'use strict';

// US-07 (#179): GET /assignments (operationId: listAssignments, openapi.yaml v0.4.0).
// INSTRUCTOR sees the students assigned to them, ADMIN sees every pairing,
// STUDENT gets 403.

const request = require('supertest');
const { createApp } = require('../src/app');
const { signToken } = require('../src/middleware/auth');
const { createMemoryUserRepository } = require('./helpers/memoryUserRepository');
const { createMemoryAssignmentRepository } = require('./helpers/memoryAssignmentRepository');
const { createMemoryAvailabilityRepository } = require('./helpers/memoryAvailabilityRepository');
const { createMemoryAppointmentRepository } = require('./helpers/memoryAppointmentRepository');

const bearer = (id, role) => `Bearer ${signToken({ id, role })}`;

function expectProblem(res, status, code) {
  expect(res.status).toBe(status);
  expect(res.headers['content-type']).toMatch(/application\/problem\+json/);
  expect(res.body).toMatchObject({ status, code });
}

let userRepo;
let assignmentRepo;
let app;
let ids;
let auth;

const make = (name, role) =>
  userRepo.create({ name, email: `${name.toLowerCase().replace(' ', '.')}@example.com`, passwordHash: 'h', role });

beforeEach(async () => {
  userRepo = createMemoryUserRepository();
  assignmentRepo = createMemoryAssignmentRepository();
  const availabilityRepo = createMemoryAvailabilityRepository();
  const appointmentRepo = createMemoryAppointmentRepository({ availabilityRepo, assignmentRepo });
  app = createApp({ userRepo, assignmentRepo, availabilityRepo, appointmentRepo });

  ids = {
    carol: (await make('Carol Student', 'STUDENT')).id,
    alice: (await make('Alice Student', 'STUDENT')).id,
    bob: (await make('Bob Student', 'STUDENT')).id,
    unassigned: (await make('Free Student', 'STUDENT')).id,
    xavier: (await make('Xavier Instructor', 'INSTRUCTOR')).id,
    yara: (await make('Yara Instructor', 'INSTRUCTOR')).id,
    idle: (await make('Idle Instructor', 'INSTRUCTOR')).id,
    admin: (await make('Admin', 'ADMIN')).id,
  };
  auth = {
    xavier: bearer(ids.xavier, 'INSTRUCTOR'),
    idle: bearer(ids.idle, 'INSTRUCTOR'),
    admin: bearer(ids.admin, 'ADMIN'),
    student: bearer(ids.alice, 'STUDENT'),
  };

  await assignmentRepo.upsert({ studentId: ids.carol, instructorId: ids.xavier, assignedBy: ids.admin });
  await assignmentRepo.upsert({ studentId: ids.bob, instructorId: ids.yara, assignedBy: ids.admin });
  await assignmentRepo.upsert({ studentId: ids.alice, instructorId: ids.xavier, assignedBy: ids.admin });
});

const list = (authHeader) => {
  const req = request(app).get('/assignments');
  return authHeader ? req.set('Authorization', authHeader) : req;
};

const detail = (student, instructor) => ({
  studentId: ids[student.key],
  studentName: student.name,
  studentEmail: `${student.name.toLowerCase().replace(' ', '.')}@example.com`,
  instructorId: ids[instructor.key],
  instructorName: instructor.name,
  instructorEmail: `${instructor.name.toLowerCase().replace(' ', '.')}@example.com`,
});
const ALICE = { key: 'alice', name: 'Alice Student' };
const BOB = { key: 'bob', name: 'Bob Student' };
const CAROL = { key: 'carol', name: 'Carol Student' };
const XAVIER = { key: 'xavier', name: 'Xavier Instructor' };
const YARA = { key: 'yara', name: 'Yara Instructor' };

describe('GET /assignments (US-07)', () => {
  describe('200', () => {
    test('INSTRUCTOR gets only their own students as AssignmentDetail', async () => {
      const res = await list(auth.xavier);

      expect(res.status).toBe(200);
      expect(res.body).toEqual([detail(ALICE, XAVIER), detail(CAROL, XAVIER)]);
    });

    test('ADMIN gets every active pairing, grouped by instructor', async () => {
      const res = await list(auth.admin);

      expect(res.status).toBe(200);
      expect(res.body).toEqual([detail(ALICE, XAVIER), detail(CAROL, XAVIER), detail(BOB, YARA)]);
    });

    test('never exposes password hashes', async () => {
      const res = await list(auth.admin);

      expect(JSON.stringify(res.body)).not.toMatch(/passwordHash/);
    });

    test('empty list for an INSTRUCTOR without students', async () => {
      const res = await list(auth.idle);

      expect(res.status).toBe(200);
      expect(res.body).toEqual([]);
    });

    test('empty list for ADMIN when nobody is paired', async () => {
      assignmentRepo.assignments.clear();

      const res = await list(auth.admin);

      expect(res.status).toBe(200);
      expect(res.body).toEqual([]);
    });

    test('skips a pairing whose user no longer exists', async () => {
      userRepo.users.delete(ids.carol);

      expect((await list(auth.xavier)).body).toEqual([detail(ALICE, XAVIER)]);
    });

    test('re-assignment through POST /assignments moves the student to the new instructor', async () => {
      const moved = await request(app)
        .post('/assignments')
        .set('Authorization', auth.admin)
        .send({ studentId: ids.alice, instructorId: ids.yara });
      expect(moved.status).toBe(201);

      expect((await list(auth.xavier)).body).toEqual([detail(CAROL, XAVIER)]);
      expect((await list(auth.admin)).body).toEqual([
        detail(CAROL, XAVIER),
        detail(ALICE, YARA),
        detail(BOB, YARA),
      ]);
    });
  });

  describe('401 / 403', () => {
    test('401 without a token', async () => {
      expectProblem(await list(null), 401, 'UNAUTHORIZED');
    });

    test('401 with an invalid token', async () => {
      expectProblem(await list('Bearer not.a.jwt'), 401, 'UNAUTHORIZED');
    });

    test('403 for STUDENT', async () => {
      expectProblem(await list(auth.student), 403, 'FORBIDDEN');
    });
  });
});
