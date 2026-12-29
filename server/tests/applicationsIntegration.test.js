import { after, afterEach, before, describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';
import dotenv from 'dotenv';
import mongoose from 'mongoose';
import request from 'supertest';
import app from '../src/app.js';
import connectDB, { disconnectDB } from '../src/config/db.js';
import Application from '../src/models/Application.js';

// Load server/.env explicitly for integration tests, then remove development MONGODB_URI
const envPath = fileURLToPath(new URL('../.env', import.meta.url));
dotenv.config({ path: envPath });
process.env.NODE_ENV = 'test';

const TEST_DB_URI = process.env.MONGODB_TEST_URI;
delete process.env.MONGODB_URI;

const extractDbName = (uri) => {
  const parsed = new URL(uri);
  return parsed.pathname.replace(/^\//, '');
};

describe('Applications & Dashboard MongoDB Integration (careertrack_test)', () => {
  const createdIds = [];

  const createViaApi = async (payload) => {
    const res = await request(app).post('/api/applications').send(payload);
    if (res.status === 201 && res.body?.data?._id) {
      createdIds.push(res.body.data._id);
    }
    return res;
  };

  before(async () => {
    assert.ok(
      TEST_DB_URI && TEST_DB_URI.trim().length > 0,
      'MONGODB_TEST_URI is required in server/.env to run integration tests.'
    );

    const targetDbName = extractDbName(TEST_DB_URI);
    assert.notEqual(
      targetDbName,
      'careertrack',
      'Refusing to run integration tests against the development database (careertrack).'
    );
    assert.equal(
      targetDbName,
      'careertrack_test',
      `Integration tests must target "careertrack_test", got "${targetDbName}".`
    );

    await connectDB(TEST_DB_URI);

    if (mongoose.connection.name !== 'careertrack_test') {
      await disconnectDB();
      assert.fail(
        `Connected to unexpected database "${mongoose.connection.name}". Aborting integration tests.`
      );
    }
  });

  afterEach(async () => {
    if (createdIds.length > 0 && mongoose.connection.name === 'careertrack_test') {
      await Application.deleteMany({ _id: { $in: createdIds } });
      createdIds.length = 0;
    }
  });

  after(async () => {
    if (createdIds.length > 0 && mongoose.connection.name === 'careertrack_test') {
      await Application.deleteMany({ _id: { $in: createdIds } });
      createdIds.length = 0;
    }
    await disconnectDB();
  });

  it('verifies empty test database dashboard statistics without division-by-zero', async () => {
    const existingCount = await Application.countDocuments();
    assert.equal(existingCount, 0, 'Expected careertrack_test to be empty before test run');

    const res = await request(app).get('/api/dashboard/stats');
    assert.equal(res.status, 200);
    assert.equal(res.body.success, true);
    assert.deepEqual(res.body.data.summary, {
      total: 0,
      applied: 0,
      assessment: 0,
      interview: 0,
      selected: 0,
      rejected: 0,
      successRate: 0,
      interviewRate: 0,
    });
    assert.equal(res.body.data.statusDistribution.length, 5);
    assert.deepEqual(res.body.data.recentApplications, []);
    assert.deepEqual(res.body.data.upcomingInterviews, []);
  });

  it('supports full CRUD lifecycle with defaults, partial updates, clearing fields, and safe deletion', async () => {
    // 1. Create with minimal required fields (checks defaults & timestamps)
    const createRes = await createViaApi({
      companyName: 'Frigga Cloud Labs',
      jobRole: 'Software Developer Intern',
      jobType: 'Internship',
      location: 'Remote',
      applicationDate: '2026-12-20',
      jobUrl: 'https://example.com/jobs/sde-intern',
      notes: 'Initial application submitted',
    });

    assert.equal(createRes.status, 201);
    assert.equal(createRes.body.success, true);
    const created = createRes.body.data;
    assert.equal(created.status, 'Applied');
    assert.equal(created.interviewDate, null);
    assert.ok(created.createdAt);
    assert.ok(created.updatedAt);

    // Create a second record to verify deletion removes only the target record
    const siblingRes = await createViaApi({
      companyName: 'Sibling Corp',
      jobRole: 'QA Intern',
      jobType: 'Internship',
      location: 'Pune',
      applicationDate: '2026-12-21',
    });
    assert.equal(siblingRes.status, 201);
    const siblingId = siblingRes.body.data._id;

    // 2. Retrieve single record
    const getRes = await request(app).get(`/api/applications/${created._id}`);
    assert.equal(getRes.status, 200);
    assert.equal(getRes.body.data.companyName, 'Frigga Cloud Labs');

    // 3. Partial update preserves unchanged fields
    const patchRes = await request(app).patch(`/api/applications/${created._id}`).send({
      status: 'Interview',
      interviewDate: '2027-01-15T10:30:00.000Z',
    });
    assert.equal(patchRes.status, 200);
    assert.equal(patchRes.body.data.status, 'Interview');
    assert.equal(patchRes.body.data.interviewDate, '2027-01-15T10:30:00.000Z');
    assert.equal(patchRes.body.data.companyName, 'Frigga Cloud Labs');
    assert.equal(patchRes.body.data.jobUrl, 'https://example.com/jobs/sde-intern');
    assert.equal(patchRes.body.data.notes, 'Initial application submitted');

    // 4. Clear optional fields
    const clearRes = await request(app).patch(`/api/applications/${created._id}`).send({
      interviewDate: null,
      jobUrl: '',
      notes: null,
    });
    assert.equal(clearRes.status, 200);
    assert.equal(clearRes.body.data.interviewDate, null);
    assert.equal(clearRes.body.data.jobUrl, null);
    assert.equal(clearRes.body.data.notes, '');

    // 5. Delete target record only; sibling must remain
    const delRes = await request(app).delete(`/api/applications/${created._id}`);
    assert.equal(delRes.status, 200);
    assert.equal(delRes.body.success, true);

    const deletedGetRes = await request(app).get(`/api/applications/${created._id}`);
    assert.equal(deletedGetRes.status, 404);

    const secondDelRes = await request(app).delete(`/api/applications/${created._id}`);
    assert.equal(secondDelRes.status, 404);

    const siblingGetRes = await request(app).get(`/api/applications/${siblingId}`);
    assert.equal(siblingGetRes.status, 200);
  });

  it('handles nonexistent valid ObjectId with 404 across GET, PATCH, and DELETE', async () => {
    const nonexistentId = new mongoose.Types.ObjectId().toString();

    const getRes = await request(app).get(`/api/applications/${nonexistentId}`);
    const patchRes = await request(app)
      .patch(`/api/applications/${nonexistentId}`)
      .send({ status: 'Interview' });
    const delRes = await request(app).delete(`/api/applications/${nonexistentId}`);

    assert.equal(getRes.status, 404);
    assert.equal(patchRes.status, 404);
    assert.equal(delRes.status, 404);
  });

  it('supports case-insensitive search, special-character search, filters, sorting, and combined queries', async () => {
    const records = [
      {
        companyName: 'Alpha Systems',
        jobRole: 'Backend Engineer',
        jobType: 'Full-time',
        location: 'Bengaluru',
        applicationDate: '2026-12-01',
        status: 'Applied',
      },
      {
        companyName: 'Beta Cloud',
        jobRole: 'Frontend Engineer',
        jobType: 'Full-time',
        location: 'Remote',
        applicationDate: '2026-12-10',
        status: 'Applied',
      },
      {
        companyName: 'Gamma C++ Core (Labs)',
        jobRole: 'Systems Intern',
        jobType: 'Internship',
        location: 'Hyderabad',
        applicationDate: '2026-12-20',
        status: 'Interview',
      },
      {
        companyName: 'Delta AI',
        jobRole: 'Backend Intern',
        jobType: 'Internship',
        location: 'Remote',
        applicationDate: '2026-12-15',
        status: 'Assessment',
      },
    ];

    for (const item of records) {
      const res = await createViaApi(item);
      assert.equal(res.status, 201);
    }

    // Case-insensitive company search
    const companyRes = await request(app).get('/api/applications?search=alpha');
    assert.equal(companyRes.status, 200);
    assert.equal(companyRes.body.count, 1);
    assert.equal(companyRes.body.data[0].companyName, 'Alpha Systems');

    // Case-insensitive jobRole search
    const roleRes = await request(app).get('/api/applications?search=BACKEND');
    assert.equal(roleRes.status, 200);
    assert.equal(roleRes.body.count, 2);

    // Special regex characters in search
    const regexRes = await request(app).get('/api/applications?search=C%2B%2B%20Core%20(Labs)');
    assert.equal(regexRes.status, 200);
    assert.equal(regexRes.body.count, 1);
    assert.equal(regexRes.body.data[0].companyName, 'Gamma C++ Core (Labs)');

    // Empty search results
    const emptySearchRes = await request(app).get('/api/applications?search=NoSuchCompany999');
    assert.equal(emptySearchRes.status, 200);
    assert.equal(emptySearchRes.body.count, 0);
    assert.deepEqual(emptySearchRes.body.data, []);

    // Filter by status and jobType
    const statusRes = await request(app).get('/api/applications?status=Assessment');
    assert.equal(statusRes.status, 200);
    assert.equal(statusRes.body.count, 1);
    assert.equal(statusRes.body.data[0].companyName, 'Delta AI');

    const typeRes = await request(app).get('/api/applications?jobType=Internship&sort=oldest');
    assert.equal(typeRes.status, 200);
    assert.equal(typeRes.body.count, 2);
    assert.deepEqual(
      typeRes.body.data.map((d) => d.companyName),
      ['Delta AI', 'Gamma C++ Core (Labs)']
    );

    // Default sort (newest first)
    const newestRes = await request(app).get('/api/applications');
    assert.equal(newestRes.status, 200);
    assert.deepEqual(
      newestRes.body.data.map((d) => d.companyName),
      ['Gamma C++ Core (Labs)', 'Delta AI', 'Beta Cloud', 'Alpha Systems']
    );

    // Combined search + filter + sort
    const combinedRes = await request(app).get(
      '/api/applications?search=engineer&status=Applied&jobType=Full-time&sort=oldest'
    );
    assert.equal(combinedRes.status, 200);
    assert.equal(combinedRes.body.count, 2);
    assert.deepEqual(
      combinedRes.body.data.map((d) => d.companyName),
      ['Alpha Systems', 'Beta Cloud']
    );
  });

  it('computes accurate dashboard statistics and updates dynamically on PATCH and DELETE', async () => {
    const dayMs = 24 * 60 * 60 * 1000;
    const futureSoon = new Date(Date.now() + 3 * dayMs).toISOString();
    const futureLater = new Date(Date.now() + 10 * dayMs).toISOString();
    const pastDate = new Date(Date.now() - 5 * dayMs).toISOString();

    const seedPayloads = [
      {
        companyName: 'Company One',
        jobRole: 'Role 1',
        jobType: 'Internship',
        location: 'Remote',
        applicationDate: '2026-12-01',
        status: 'Applied',
      },
      {
        companyName: 'Company Two',
        jobRole: 'Role 2',
        jobType: 'Internship',
        location: 'Pune',
        applicationDate: '2026-12-05',
        status: 'Assessment',
      },
      {
        companyName: 'Company Three',
        jobRole: 'Role 3',
        jobType: 'Full-time',
        location: 'Bengaluru',
        applicationDate: '2026-12-10',
        status: 'Interview',
        interviewDate: futureLater,
      },
      {
        companyName: 'Company Four',
        jobRole: 'Role 4',
        jobType: 'Full-time',
        location: 'Remote',
        applicationDate: '2026-12-15',
        status: 'Interview',
        interviewDate: pastDate, // Past interview must be excluded
      },
      {
        companyName: 'Company Five',
        jobRole: 'Role 5',
        jobType: 'Internship',
        location: 'Chennai',
        applicationDate: '2026-12-20',
        status: 'Selected',
        interviewDate: futureSoon, // Selected status must be excluded from upcoming
      },
      {
        companyName: 'Company Six',
        jobRole: 'Role 6',
        jobType: 'Full-time',
        location: 'Noida',
        applicationDate: '2026-12-22',
        status: 'Rejected',
      },
    ];

    const createdDocs = [];
    for (const payload of seedPayloads) {
      const res = await createViaApi(payload);
      assert.equal(res.status, 201);
      createdDocs.push(res.body.data);
    }

    // Independent expected calculations: total=6, selected=1 (16.7%), interview=2 (33.3%)
    const statsRes = await request(app).get('/api/dashboard/stats');
    assert.equal(statsRes.status, 200);
    assert.deepEqual(statsRes.body.data.summary, {
      total: 6,
      applied: 1,
      assessment: 1,
      interview: 2,
      selected: 1,
      rejected: 1,
      successRate: 16.7,
      interviewRate: 33.3,
    });

    // Recent applications limited to 5, newest first
    assert.equal(statsRes.body.data.recentApplications.length, 5);
    assert.deepEqual(
      statsRes.body.data.recentApplications.map((a) => a.companyName),
      ['Company Six', 'Company Five', 'Company Four', 'Company Three', 'Company Two']
    );

    // Upcoming interviews: only Company Three
    assert.equal(statsRes.body.data.upcomingInterviews.length, 1);
    assert.equal(statsRes.body.data.upcomingInterviews[0].companyName, 'Company Three');

    // Update Company One -> Interview with earlier future date, and delete Company Six
    await request(app).patch(`/api/applications/${createdDocs[0]._id}`).send({
      status: 'Interview',
      interviewDate: futureSoon,
    });
    await request(app).delete(`/api/applications/${createdDocs[5]._id}`);

    // Now total=5, applied=0, assessment=1, interview=3 (60%), selected=1 (20%), rejected=0
    const updatedStatsRes = await request(app).get('/api/dashboard/stats');
    assert.equal(updatedStatsRes.status, 200);
    assert.deepEqual(updatedStatsRes.body.data.summary, {
      total: 5,
      applied: 0,
      assessment: 1,
      interview: 3,
      selected: 1,
      rejected: 0,
      successRate: 20,
      interviewRate: 60,
    });

    // Upcoming interviews sorted chronologically ascending: Company One (futureSoon), then Company Three (futureLater)
    assert.deepEqual(
      updatedStatsRes.body.data.upcomingInterviews.map((a) => a.companyName),
      ['Company One', 'Company Three']
    );
  });
});
