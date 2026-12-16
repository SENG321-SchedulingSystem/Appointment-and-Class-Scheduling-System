'use strict';

// Shared helpers for the Firestore Emulator integration tests.
// Everything here talks to the REAL Express app with the REAL Firestore repositories
// (no in-memory fakes); only the emulator replaces Google's servers.
//
// The tests never delete or reset data, so they can run next to the seeded demo users.
// Instead, every run creates its own users with unique e-mail addresses (RUN_ID).

const request = require('supertest');
const { createApp } = require('../../src/app');
const { createUserRepository } = require('../../src/repositories/userRepository');
const { hashPassword } = require('../../src/services/password');
const { getDb } = require('../../src/config/firebase');

// Throw-away password for the users created by the tests (not a real credential).
const PASSWORD = 'Integration-Pass-1';
const RUN_ID = `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;

let counter = 0;
const nextEmail = (label) => `it-${RUN_ID}-${label}-${++counter}@example.com`;
const bearer = (token) => `Bearer ${token}`;

// The index-th one-hour slot, starting 2 days from now. Different indexes never overlap.
function slotTime(index, minutes = 60) {
  const start = Date.now() + 48 * 3600 * 1000 + index * 2 * 3600 * 1000;
  return {
    startTime: new Date(start).toISOString(),
    endTime: new Date(start + minutes * 60 * 1000).toISOString(),
  };
}

function expectProblem(res, status, code) {
  expect(res.status).toBe(status);
  expect(res.headers['content-type']).toMatch(/application\/problem\+json/);
  expect(res.body).toMatchObject({ status, code });
}

async function login(app, email, password = PASSWORD) {
  const res = await request(app).post('/auth/login').send({ email, password });
  expect(res.status).toBe(200);
  return res.body; // { token, userId, name, role }
}

async function createHarness() {
  const app = createApp();
  const userRepo = createUserRepository();

  // POST /users is ADMIN-only, so the first admin is written straight to Firestore.
  const adminEmail = nextEmail('admin');
  await userRepo.create({
    name: `IT admin ${RUN_ID}`,
    email: adminEmail,
    passwordHash: await hashPassword(PASSWORD),
    role: 'ADMIN',
  });
  const admin = await login(app, adminEmail);
  const adminAuth = bearer(admin.token);

  // Creates a user through POST /users, then logs in as that user.
  async function createUser(label, role) {
    const email = nextEmail(label);
    const name = `IT ${label} ${RUN_ID}`;
    const res = await request(app)
      .post('/users')
      .set('Authorization', adminAuth)
      .send({ name, email, password: PASSWORD, role });
    expect(res.status).toBe(201);
    const session = await login(app, email);
    return { id: res.body.id, name, email, role, token: session.token, auth: bearer(session.token) };
  }

  async function assign(student, instructor) {
    return request(app)
      .post('/assignments')
      .set('Authorization', adminAuth)
      .send({ studentId: student.id, instructorId: instructor.id });
  }

  async function createSlot(instructor, index) {
    const times = slotTime(index);
    const res = await request(app).post('/availability').set('Authorization', instructor.auth).send(times);
    expect(res.status).toBe(201);
    return res.body; // { id, instructorId, startTime, endTime, status }
  }

  // Returns the pending request (not awaited), so callers can fire several at once.
  const book = (student, availabilityId) =>
    request(app).post('/appointments').set('Authorization', student.auth).send({ availabilityId });

  return { app, admin, adminAuth, createUser, assign, createSlot, book };
}

// Closes the Firestore connection so Jest can exit cleanly. Call it from afterAll.
async function closeFirestore() {
  try {
    await getDb().terminate();
  } catch {
    // already closed
  }
}

module.exports = { closeFirestore, request, PASSWORD, RUN_ID, bearer, slotTime, expectProblem, login, createHarness };
