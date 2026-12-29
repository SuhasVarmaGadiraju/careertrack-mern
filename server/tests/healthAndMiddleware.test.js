import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import request from 'supertest';
import app from '../src/app.js';
import { errorHandler } from '../src/middleware/errorHandler.js';

describe('Health & Core Middleware', () => {
  it('GET /api/health returns 200 OK and service metadata', async () => {
    const res = await request(app).get('/api/health');

    assert.equal(res.status, 200);
    assert.equal(res.body.status, 'ok');
    assert.equal(res.body.service, 'CareerTrack API');
    assert.ok(res.body.timestamp);
    assert.equal(res.headers['x-powered-by'], undefined);
    assert.equal(res.headers['x-content-type-options'], 'nosniff');
  });

  it('Unknown endpoint returns 404 JSON error', async () => {
    const res = await request(app).get('/api/does-not-exist');

    assert.equal(res.status, 404);
    assert.equal(res.body.success, false);
    assert.match(res.body.message, /Route not found/);
  });

  it('Malformed JSON body returns 400 Invalid JSON payload', async () => {
    const res = await request(app)
      .post('/api/applications')
      .set('Content-Type', 'application/json')
      .send('{"companyName": "Broken JSON"');

    assert.equal(res.status, 400);
    assert.equal(res.body.success, false);
    assert.equal(res.body.message, 'Invalid JSON payload');
  });

  it('Oversized JSON payload returns 413', async () => {
    const largeNotes = 'a'.repeat(110 * 1024);
    const res = await request(app).post('/api/applications').send({ notes: largeNotes });

    assert.equal(res.status, 413);
    assert.equal(res.body.success, false);
    assert.equal(res.body.message, 'Request payload too large');
  });

  it('errorHandler masks internal error details in production', () => {
    const prevEnv = process.env.NODE_ENV;
    process.env.NODE_ENV = 'production';

    let statusSent;
    let bodySent;
    const mockRes = {
      status(code) {
        statusSent = code;
        return this;
      },
      json(payload) {
        bodySent = payload;
      },
    };

    try {
      errorHandler(new Error('Sensitive DB detail'), {}, mockRes, () => {});
      assert.equal(statusSent, 500);
      assert.deepEqual(bodySent, {
        success: false,
        message: 'Internal Server Error',
      });
    } finally {
      process.env.NODE_ENV = prevEnv;
    }
  });
});
