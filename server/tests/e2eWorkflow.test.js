import { after, before, describe, it } from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import { fileURLToPath } from 'node:url';
import dotenv from 'dotenv';
import mongoose from 'mongoose';
import app from '../src/app.js';
import connectDB, { disconnectDB } from '../src/config/db.js';
import Application from '../src/models/Application.js';

const envPath = fileURLToPath(new URL('../.env', import.meta.url));
dotenv.config({ path: envPath });
process.env.NODE_ENV = 'test';

const TEST_DB_URI = process.env.MONGODB_TEST_URI;
delete process.env.MONGODB_URI;

const extractDbName = (uri) => new URL(uri).pathname.replace(/^\//, '');

describe('End-to-End HTTP Lifecycle (Isolated careertrack_test)', () => {
  let server;
  let baseUrl;
  const createdIds = [];

  before(async () => {
    assert.ok(TEST_DB_URI, 'MONGODB_TEST_URI is required');
    assert.equal(extractDbName(TEST_DB_URI), 'careertrack_test');

    await connectDB(TEST_DB_URI);
    assert.equal(mongoose.connection.name, 'careertrack_test');

    server = http.createServer(app);
    await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
    const { port } = server.address();
    baseUrl = `http://127.0.0.1:${port}/api`;
  });

  after(async () => {
    if (createdIds.length > 0 && mongoose.connection.name === 'careertrack_test') {
      await Application.deleteMany({ _id: { $in: createdIds } });
      createdIds.length = 0;
    }
    if (server) {
      await new Promise((resolve) => server.close(resolve));
    }
    await disconnectDB();
  });

  it('completes Create -> Retrieve -> Search -> Filter -> Update -> Dashboard -> Delete over HTTP', async () => {
    // 1. Create
    const createRes = await fetch(`${baseUrl}/applications`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        companyName: 'E2E Cloud Labs',
        jobRole: 'MERN Stack Intern',
        jobType: 'Internship',
        location: 'Remote',
        applicationDate: '2026-12-22',
        status: 'Applied',
        jobUrl: 'https://example.com/jobs/e2e',
        notes: 'E2E lifecycle test record',
      }),
    });
    assert.equal(createRes.status, 201);
    const createdBody = await createRes.json();
    const id = createdBody.data._id;
    createdIds.push(id);

    // 2. Retrieve
    const getRes = await fetch(`${baseUrl}/applications/${id}`);
    assert.equal(getRes.status, 200);
    const getBody = await getRes.json();
    assert.equal(getBody.data.companyName, 'E2E Cloud Labs');

    // 3. Search & Filter
    const listRes = await fetch(
      `${baseUrl}/applications?search=E2E&status=Applied&jobType=Internship&sort=newest`
    );
    assert.equal(listRes.status, 200);
    const listBody = await listRes.json();
    assert.equal(listBody.count, 1);
    assert.equal(listBody.data[0]._id, id);

    // 4. Update (PATCH)
    const futureDate = new Date(Date.now() + 5 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10);
    const patchRes = await fetch(`${baseUrl}/applications/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status: 'Interview', interviewDate: futureDate }),
    });
    assert.equal(patchRes.status, 200);
    const patchBody = await patchRes.json();
    assert.equal(patchBody.data.status, 'Interview');
    assert.equal(patchBody.data.companyName, 'E2E Cloud Labs');

    // 5. View Dashboard Changes
    const statsRes = await fetch(`${baseUrl}/dashboard/stats`);
    assert.equal(statsRes.status, 200);
    const statsBody = await statsRes.json();
    assert.equal(statsBody.data.summary.total, 1);
    assert.equal(statsBody.data.summary.interview, 1);
    assert.equal(statsBody.data.upcomingInterviews.length, 1);

    // 6. Delete & Verify Removal
    const delRes = await fetch(`${baseUrl}/applications/${id}`, { method: 'DELETE' });
    assert.equal(delRes.status, 200);

    const afterDelRes = await fetch(`${baseUrl}/applications/${id}`);
    assert.equal(afterDelRes.status, 404);

    const finalStatsRes = await fetch(`${baseUrl}/dashboard/stats`);
    const finalStatsBody = await finalStatsRes.json();
    assert.equal(finalStatsBody.data.summary.total, 0);
  });
});
