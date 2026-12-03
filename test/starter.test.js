const { describe, it, beforeEach } = require('node:test');
const assert = require('node:assert/strict');
const app = require('../src/app');
const registrationRepository = require('../src/repositories/registrationRepository');

describe('Meeple & Dice Club API Integration Tests', () => {
  let server;
  let baseUrl;

  beforeEach(async () => {
    registrationRepository.resetRepository();
    if (server) {
      await new Promise((resolve) => server.close(resolve));
    }
    await new Promise((resolve) => {
      server = app.listen(0, () => {
        const { port } = server.address();
        baseUrl = `http://127.0.0.1:${port}`;
        resolve();
      });
    });
  });

  it('GET /api/live/pulse should return dynamic club metrics and table statuses', async () => {
    const res1 = await fetch(`${baseUrl}/api/live/pulse`);
    assert.equal(res1.status, 200);
    const body1 = await res1.json();
    assert.equal(body1.success, true);
    assert.ok(Array.isArray(body1.data.tables));
    assert.ok(Array.isArray(body1.data.liveFeed));

    const res2 = await fetch(`${baseUrl}/api/live/pulse`);
    const body2 = await res2.json();
    assert.equal(body2.data.pollNumber, body1.data.pollNumber + 1);

    await new Promise((resolve) => server.close(resolve));
  });

  it('POST /api/registrations should reject invalid memberCode regex and missing fields with 400', async () => {
    const res = await fetch(`${baseUrl}/api/registrations`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        fullName: 'A',
        email: 'not-an-email',
        memberCode: 'INVALID-99',
        sessionId: 'dnd-ravenloft',
        seatsCount: 2,
        experienceLevel: 'beginner',
        agreedToRules: false
      })
    });

    assert.equal(res.status, 400);
    const body = await res.json();
    assert.equal(body.success, false);
    assert.ok(body.errors.fullName);
    assert.ok(body.errors.email);
    assert.ok(body.errors.memberCode);
    assert.ok(body.errors.agreedToRules);

    await new Promise((resolve) => server.close(resolve));
  });

  it('POST /api/registrations should create a reservation when valid data is provided', async () => {
    const res = await fetch(`${baseUrl}/api/registrations`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        fullName: 'Katarzyna Nowak',
        email: 'k.nowak@example.com',
        memberCode: 'CLUB-7741',
        sessionId: 'mini-painting',
        seatsCount: 2,
        experienceLevel: 'beginner',
        notes: 'First time painting minis!',
        agreedToRules: true
      })
    });

    assert.equal(res.status, 201);
    const body = await res.json();
    assert.equal(body.success, true);
    assert.match(body.registration.confirmationCode, /^CLUB-RES-\d{3}$/);
    assert.equal(body.registration.memberCode, 'CLUB-7741');

    await new Promise((resolve) => server.close(resolve));
  });
});
