import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import request from 'supertest';
import app from '../src/app.js';
import { escapeRegex, parseStrictDate } from '../src/utils/dateUtils.js';
import {
  validateCreateApplication,
  validateUpdateApplication,
} from '../src/validators/applicationValidator.js';

const validPayload = {
  companyName: 'Frigga Cloud Labs',
  jobRole: 'Software Developer Intern',
  jobType: 'Internship',
  location: 'Remote',
  applicationDate: '2026-12-20',
  status: 'Applied',
};

describe('Input & Query Validation (HTTP Layer)', () => {
  it('POST /api/applications rejects missing companyName', async () => {
    const payload = { ...validPayload };
    delete payload.companyName;

    const res = await request(app).post('/api/applications').send(payload);
    assert.equal(res.status, 400);
    assert.equal(res.body.success, false);
    assert.ok(res.body.errors.some((e) => e.field === 'companyName'));
  });

  it('POST /api/applications rejects whitespace-only jobRole', async () => {
    const res = await request(app)
      .post('/api/applications')
      .send({ ...validPayload, jobRole: '   ' });

    assert.equal(res.status, 400);
    assert.ok(res.body.errors.some((e) => e.field === 'jobRole'));
  });

  it('POST /api/applications rejects invalid jobType and status', async () => {
    const res = await request(app)
      .post('/api/applications')
      .send({ ...validPayload, jobType: 'Contract', status: 'Offer' });

    assert.equal(res.status, 400);
    assert.ok(res.body.errors.some((e) => e.field === 'jobType'));
    assert.ok(res.body.errors.some((e) => e.field === 'status'));
  });

  it('POST /api/applications rejects invalid applicationDate and interviewDate', async () => {
    const res = await request(app)
      .post('/api/applications')
      .send({
        ...validPayload,
        applicationDate: '2026-02-30',
        interviewDate: 'not-a-date',
      });

    assert.equal(res.status, 400);
    assert.ok(res.body.errors.some((e) => e.field === 'applicationDate'));
    assert.ok(res.body.errors.some((e) => e.field === 'interviewDate'));
  });

  it('POST /api/applications rejects invalid jobUrl', async () => {
    const res = await request(app)
      .post('/api/applications')
      .send({ ...validPayload, jobUrl: 'ftp://example.com/job' });

    assert.equal(res.status, 400);
    assert.ok(res.body.errors.some((e) => e.field === 'jobUrl'));
  });

  it('POST /api/applications rejects unexpected fields', async () => {
    const res = await request(app)
      .post('/api/applications')
      .send({ ...validPayload, _id: '67714a1b2c3d4e5f6a7b8c9d', admin: true });

    assert.equal(res.status, 400);
    assert.ok(res.body.errors.some((e) => e.field === '_id'));
    assert.ok(res.body.errors.some((e) => e.field === 'admin'));
  });

  it('GET /api/applications rejects invalid filter, sort, and unknown query params', async () => {
    const res = await request(app).get(
      '/api/applications?status=Unknown&jobType=Freelance&sort=random&extra=1'
    );

    assert.equal(res.status, 400);
    assert.ok(res.body.errors.some((e) => e.field === 'status'));
    assert.ok(res.body.errors.some((e) => e.field === 'jobType'));
    assert.ok(res.body.errors.some((e) => e.field === 'sort'));
    assert.ok(res.body.errors.some((e) => e.field === 'extra'));
  });

  it('GET, PATCH, DELETE /api/applications/:id reject malformed ObjectIds with 400', async () => {
    const getRes = await request(app).get('/api/applications/invalid-id');
    const patchRes = await request(app)
      .patch('/api/applications/invalid-id')
      .send({ status: 'Interview' });
    const delRes = await request(app).delete('/api/applications/invalid-id');

    assert.equal(getRes.status, 400);
    assert.equal(patchRes.status, 400);
    assert.equal(delRes.status, 400);
  });

  it('PATCH /api/applications/:id rejects empty body and unsupported fields', async () => {
    const validId = '67714a1b2c3d4e5f6a7b8c9d';
    const emptyRes = await request(app).patch(`/api/applications/${validId}`).send({});
    const extraRes = await request(app)
      .patch(`/api/applications/${validId}`)
      .send({ createdAt: '2026-01-01' });

    assert.equal(emptyRes.status, 400);
    assert.equal(extraRes.status, 400);
  });
});

describe('Date, Regex & Validator Unit Tests', () => {
  it('parseStrictDate normalizes YYYY-MM-DD to UTC midnight and rejects invalid dates', () => {
    const parsed = parseStrictDate('2026-12-20');
    assert.ok(parsed instanceof Date);
    assert.equal(parsed.toISOString(), '2026-12-20T00:00:00.000Z');
    assert.equal(parseStrictDate('2026-02-30'), null);
    assert.equal(parseStrictDate(12345), null);
  });

  it('escapeRegex escapes special regex characters safely', () => {
    assert.equal(escapeRegex('C++ (Intern).*'), 'C\\+\\+ \\(Intern\\)\\.\\*');
  });

  it('validateCreateApplication sanitizes valid input', () => {
    const { errors, sanitizedData } = validateCreateApplication({
      ...validPayload,
      companyName: '  Frigga Cloud Labs  ',
      jobUrl: 'https://example.com/jobs/1',
    });

    assert.equal(errors.length, 0);
    assert.equal(sanitizedData.companyName, 'Frigga Cloud Labs');
    assert.equal(sanitizedData.applicationDate.toISOString(), '2026-12-20T00:00:00.000Z');
  });

  it('validateUpdateApplication allows clearing optional fields', () => {
    const { errors, sanitizedData } = validateUpdateApplication({
      interviewDate: null,
      jobUrl: '',
      notes: null,
    });

    assert.equal(errors.length, 0);
    assert.equal(sanitizedData.interviewDate, null);
    assert.equal(sanitizedData.jobUrl, null);
    assert.equal(sanitizedData.notes, '');
  });
});
