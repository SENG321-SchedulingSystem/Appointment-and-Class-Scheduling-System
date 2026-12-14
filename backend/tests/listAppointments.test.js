'use strict';

// US-06 (#179): GET /appointments (operationId: listAppointments, openapi.yaml v0.4.0).
// STUDENT sees the appointments they booked, INSTRUCTOR sees the appointments on
// their own slots, ADMIN gets 403. Optional from / to bound the slot times.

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
let availabilityRepo;
let appointmentRepo;
let app;
let ids;
let auth;

const make = (name, role) =>
  userRepo.create({ name, email: `${name.toLowerCase().replace(' ', '.')}@example.com`, passwordHash: 'h', role });

// Puts a BOOKED slot and its SCHEDULED appointment straight into the stores.
async function seedAppointment(apptId, studentId, instructorId, startTime, endTime) {
  const slot = await availabilityRepo.create({
    id: `slot_${apptId}`,
    instructorId,
    startTime,
    endTime,
    status: 'BOOKED',
  });
  appointmentRepo.appointments.set(apptId, {
    id: apptId,
    availabilityId: slot.id,
    studentId,
    status: 'SCHEDULED',
  });
}

beforeEach(async () => {
  userRepo = createMemoryUserRepository();
  assignmentRepo = createMemoryAssignmentRepository();
  availabilityRepo = createMemoryAvailabilityRepository();
  appointmentRepo = createMemoryAppointmentRepository({ availabilityRepo, assignmentRepo });
  app = createApp({ userRepo, assignmentRepo, availabilityRepo, appointmentRepo });

  ids = {
    studentA: (await make('Alice Student', 'STUDENT')).id,
    studentB: (await make('Bob Student', 'STUDENT')).id,
    studentIdle: (await make('Idle Student', 'STUDENT')).id,
    instructorX: (await make('Xavier Instructor', 'INSTRUCTOR')).id,
    instructorY: (await make('Yara Instructor', 'INSTRUCTOR')).id,
    instructorIdle: (await make('Idle Instructor', 'INSTRUCTOR')).id,
    admin: (await make('Admin', 'ADMIN')).id,
  };
  auth = {
    studentA: bearer(ids.studentA, 'STUDENT'),
    studentIdle: bearer(ids.studentIdle, 'STUDENT'),
    instructorX: bearer(ids.instructorX, 'INSTRUCTOR'),
    instructorIdle: bearer(ids.instructorIdle, 'INSTRUCTOR'),
    admin: bearer(ids.admin, 'ADMIN'),
  };

  // Seeded out of chronological order to prove the response is sorted.
  await seedAppointment('apt_3', ids.studentA, ids.instructorX, '2030-01-12T10:00:00Z', '2030-01-12T11:00:00Z');
  await seedAppointment('apt_1', ids.studentA, ids.instructorX, '2030-01-10T10:00:00Z', '2030-01-10T11:00:00Z');
  await seedAppointment('apt_2', ids.studentB, ids.instructorX, '2030-01-11T10:00:00Z', '2030-01-11T11:00:00Z');
  await seedAppointment('apt_4', ids.studentB, ids.instructorY, '2030-01-09T10:00:00Z', '2030-01-09T11:00:00Z');

  // An unbooked slot of instructor X must not show up as an appointment.
  await availabilityRepo.create({
    id: 'slot_open',
    instructorId: ids.instructorX,
    startTime: '2030-01-13T10:00:00Z',
    endTime: '2030-01-13T11:00:00Z',
  });
});

const list = (authHeader, query = {}) => {
  const req = request(app).get('/appointments').query(query);
  return authHeader ? req.set('Authorization', authHeader) : req;
};

describe('GET /appointments (US-06)', () => {
  describe('200', () => {
    test('STUDENT gets only their own appointments as AppointmentDetail, sorted by startTime', async () => {
      const res = await list(auth.studentA);

      expect(res.status).toBe(200);
      expect(res.body).toEqual([
        {
          id: 'apt_1',
          availabilityId: 'slot_apt_1',
          studentId: ids.studentA,
          status: 'SCHEDULED',
          instructorId: ids.instructorX,
          instructorName: 'Xavier Instructor',
          studentName: 'Alice Student',
          studentEmail: 'alice.student@example.com',
          startTime: '2030-01-10T10:00:00Z',
          endTime: '2030-01-10T11:00:00Z',
        },
        {
          id: 'apt_3',
          availabilityId: 'slot_apt_3',
          studentId: ids.studentA,
          status: 'SCHEDULED',
          instructorId: ids.instructorX,
          instructorName: 'Xavier Instructor',
          studentName: 'Alice Student',
          studentEmail: 'alice.student@example.com',
          startTime: '2030-01-12T10:00:00Z',
          endTime: '2030-01-12T11:00:00Z',
        },
      ]);
    });

    test('INSTRUCTOR gets only appointments booked on their own slots, with student details', async () => {
      const res = await list(auth.instructorX);

      expect(res.status).toBe(200);
      expect(res.body.map((a) => a.id)).toEqual(['apt_1', 'apt_2', 'apt_3']);
      expect(res.body.every((a) => a.instructorId === ids.instructorX)).toBe(true);
      expect(res.body[1]).toMatchObject({
        studentId: ids.studentB,
        studentName: 'Bob Student',
        studentEmail: 'bob.student@example.com',
        instructorName: 'Xavier Instructor',
      });
    });

    test('never exposes password hashes', async () => {
      const res = await list(auth.instructorX);

      expect(JSON.stringify(res.body)).not.toMatch(/passwordHash/);
    });

    test('empty list for a STUDENT without appointments', async () => {
      const res = await list(auth.studentIdle);

      expect(res.status).toBe(200);
      expect(res.body).toEqual([]);
    });

    test('empty list for an INSTRUCTOR without slots', async () => {
      const res = await list(auth.instructorIdle);

      expect(res.status).toBe(200);
      expect(res.body).toEqual([]);
    });

    test('from / to filter STUDENT appointments by slot startTime / endTime (bounds inclusive)', async () => {
      const res = await list(auth.studentA, { from: '2030-01-10T10:00:00Z', to: '2030-01-10T11:00:00Z' });

      expect(res.status).toBe(200);
      expect(res.body.map((a) => a.id)).toEqual(['apt_1']);
    });

    test('from / to filter INSTRUCTOR appointments', async () => {
      const onlyFrom = await list(auth.instructorX, { from: '2030-01-11T00:00:00Z' });
      const onlyTo = await list(auth.instructorX, { to: '2030-01-11T11:00:00Z' });
      const window = await list(auth.instructorX, { from: '2030-01-11T00:00:00Z', to: '2030-01-11T23:59:59Z' });

      expect(onlyFrom.body.map((a) => a.id)).toEqual(['apt_2', 'apt_3']);
      expect(onlyTo.body.map((a) => a.id)).toEqual(['apt_1', 'apt_2']);
      expect(window.body.map((a) => a.id)).toEqual(['apt_2']);
    });

    test('skips an appointment whose slot or participant no longer exists', async () => {
      availabilityRepo.availabilities.delete('slot_apt_1');
      userRepo.users.delete(ids.studentB);

      expect((await list(auth.studentA)).body.map((a) => a.id)).toEqual(['apt_3']);
      expect((await list(auth.instructorX)).body.map((a) => a.id)).toEqual(['apt_3']);
    });

    test('a range that matches nothing returns an empty list', async () => {
      const res = await list(auth.studentA, { from: '2031-01-01T00:00:00Z' });

      expect(res.status).toBe(200);
      expect(res.body).toEqual([]);
    });

    test('accepts timezone offsets in from / to', async () => {
      // 2030-01-11T13:00:00+03:00 == 2030-01-11T10:00:00Z
      const res = await list(auth.instructorX, { from: '2030-01-11T13:00:00+03:00' });

      expect(res.status).toBe(200);
      expect(res.body.map((a) => a.id)).toEqual(['apt_2', 'apt_3']);
    });

    test('an appointment booked through POST /appointments shows up for both sides', async () => {
      await assignmentRepo.upsert({ studentId: ids.studentIdle, instructorId: ids.instructorIdle, assignedBy: ids.admin });
      await availabilityRepo.create({
        id: 'slot_new',
        instructorId: ids.instructorIdle,
        startTime: '2030-02-01T10:00:00Z',
        endTime: '2030-02-01T11:00:00Z',
      });

      const booked = await request(app)
        .post('/appointments')
        .set('Authorization', auth.studentIdle)
        .send({ availabilityId: 'slot_new' });
      expect(booked.status).toBe(201);

      const forStudent = await list(auth.studentIdle);
      const forInstructor = await list(auth.instructorIdle);

      expect(forStudent.body).toEqual([
        {
          ...booked.body,
          instructorId: ids.instructorIdle,
          instructorName: 'Idle Instructor',
          studentName: 'Idle Student',
          studentEmail: 'idle.student@example.com',
          startTime: '2030-02-01T10:00:00Z',
          endTime: '2030-02-01T11:00:00Z',
        },
      ]);
      expect(forInstructor.body).toEqual(forStudent.body);
    });
  });

  describe('400 VALIDATION_ERROR', () => {
    test.each([
      [{ from: 'not-a-date' }, /from must be a valid ISO-8601/],
      [{ to: '2030-01-10' }, /to must be a valid ISO-8601/],
      [{ from: '2030-13-45T99:00:00Z' }, /from must be a valid ISO-8601/],
      [{ from: '' }, /from must be a valid ISO-8601/],
    ])('invalid query %o', async (query, detail) => {
      const res = await list(auth.studentA, query);

      expectProblem(res, 400, 'VALIDATION_ERROR');
      expect(res.body.detail).toMatch(detail);
    });

    test('reports both from and to for an INSTRUCTOR', async () => {
      const res = await list(auth.instructorX, { from: 'yesterday', to: 'tomorrow' });

      expectProblem(res, 400, 'VALIDATION_ERROR');
      expect(res.body.detail).toMatch(/from must be/);
      expect(res.body.detail).toMatch(/to must be/);
    });

    test('rejects a repeated query parameter', async () => {
      const res = await request(app)
        .get('/appointments?from=2030-01-10T10:00:00Z&from=2030-01-11T10:00:00Z')
        .set('Authorization', auth.studentA);

      expectProblem(res, 400, 'VALIDATION_ERROR');
    });
  });

  describe('401 / 403', () => {
    test('401 without a token', async () => {
      expectProblem(await list(null), 401, 'UNAUTHORIZED');
    });

    test('401 with an invalid token', async () => {
      expectProblem(await list('Bearer not.a.jwt'), 401, 'UNAUTHORIZED');
    });

    test('403 for ADMIN', async () => {
      expectProblem(await list(auth.admin), 403, 'FORBIDDEN');
    });

    test('403 for ADMIN takes precedence over an invalid query', async () => {
      expectProblem(await list(auth.admin, { from: 'bad' }), 403, 'FORBIDDEN');
    });
  });
});
