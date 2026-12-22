'use strict';

// Integration test (Firestore Emulator): the MVP flow through the real API and real Firestore
// repositories: admin creates users -> pairs them -> instructor publishes a slot -> student books it.
// The tests in this file run in order and share state (one story, step by step).

const { closeFirestore, request, bearer, slotTime, expectProblem, RUN_ID, createHarness } = require('./harness');

describe('Integration (Firestore Emulator): admin, instructor and student booking flow', () => {
  let h;
  let instructor;
  let student;
  let outsider; // a student who is never paired with an instructor
  let slot;

  afterAll(closeFirestore);

  beforeAll(async () => {
    h = await createHarness();
    instructor = await h.createUser('instructor', 'INSTRUCTOR');
    student = await h.createUser('student', 'STUDENT');
    outsider = await h.createUser('outsider', 'STUDENT');
  });

  it('GET /health/ready reports that the emulator is reachable', async () => {
    const res = await request(h.app).get('/health/ready');
    expect(res.status).toBe(200);
    expect(res.body).toEqual({ status: 'ready', firestore: 'reachable' });
  });

  it('lets the admin list users by role without leaking password hashes', async () => {
    const res = await request(h.app).get('/users').query({ role: 'INSTRUCTOR' }).set('Authorization', h.adminAuth);
    expect(res.status).toBe(200);
    expect(res.body.map((u) => u.id)).toContain(instructor.id);
    expect(res.body.map((u) => u.id)).not.toContain(student.id);
    expect(JSON.stringify(res.body)).not.toMatch(/passwordHash/i);
  });

  it('rejects a duplicate e-mail (case-insensitive) with 409 EMAIL_ALREADY_EXISTS', async () => {
    const res = await request(h.app)
      .post('/users')
      .set('Authorization', h.adminAuth)
      .send({ name: 'Duplicate', email: instructor.email.toUpperCase(), password: 'Another-Pass-1', role: 'STUDENT' });
    expectProblem(res, 409, 'EMAIL_ALREADY_EXISTS');
  });

  it('rejects a wrong password with 401', async () => {
    const res = await request(h.app).post('/auth/login').send({ email: student.email, password: 'wrong-password' });
    expectProblem(res, 401, 'UNAUTHORIZED');
  });

  it('lets the instructor create a slot', async () => {
    slot = await h.createSlot(instructor, 0);
    expect(slot).toMatchObject({ instructorId: instructor.id, status: 'AVAILABLE' });
    expect(typeof slot.id).toBe('string');
  });

  it('rejects a slot that starts in the past with 400 PAST_START_TIME', async () => {
    const res = await request(h.app)
      .post('/availability')
      .set('Authorization', instructor.auth)
      .send({
        startTime: new Date(Date.now() - 2 * 3600 * 1000).toISOString(),
        endTime: new Date(Date.now() - 3600 * 1000).toISOString(),
      });
    expectProblem(res, 400, 'PAST_START_TIME');
  });

  it('rejects an overlapping slot with 400 SLOT_OVERLAP', async () => {
    const res = await request(h.app).post('/availability').set('Authorization', instructor.auth).send(slotTime(0));
    expectProblem(res, 400, 'SLOT_OVERLAP');
  });

  it('blocks a student without an instructor: 403 INSTRUCTOR_NOT_ASSIGNED', async () => {
    const view = await request(h.app).get('/availability').set('Authorization', outsider.auth);
    expectProblem(view, 403, 'INSTRUCTOR_NOT_ASSIGNED');

    const booking = await h.book(outsider, slot.id);
    expectProblem(booking, 403, 'INSTRUCTOR_NOT_ASSIGNED');
  });

  it('lets the admin pair the student with the instructor (201)', async () => {
    const res = await h.assign(student, instructor);
    expect(res.status).toBe(201);
    expect(res.body).toMatchObject({ studentId: student.id, instructorId: instructor.id });
  });

  it('shows the paired student the open slot', async () => {
    const res = await request(h.app).get('/availability').set('Authorization', student.auth);
    expect(res.status).toBe(200);
    expect(res.body.find((s) => s.id === slot.id)).toMatchObject({ status: 'AVAILABLE', instructorId: instructor.id });
  });

  it('books the slot: 201 SCHEDULED', async () => {
    const res = await h.book(student, slot.id);
    expect(res.status).toBe(201);
    expect(res.body).toMatchObject({ availabilityId: slot.id, studentId: student.id, status: 'SCHEDULED' });
  });

  it('marks the slot BOOKED for the instructor and hides it from the student', async () => {
    const own = await request(h.app).get('/availability').set('Authorization', instructor.auth);
    expect(own.status).toBe(200);
    expect(own.body.find((s) => s.id === slot.id).status).toBe('BOOKED');

    const view = await request(h.app).get('/availability').set('Authorization', student.auth);
    expect(view.body.map((s) => s.id)).not.toContain(slot.id);
  });

  it('answers 409 SLOT_UNAVAILABLE when the same slot is booked again', async () => {
    const res = await h.book(student, slot.id);
    expectProblem(res, 409, 'SLOT_UNAVAILABLE');
  });

  it('answers 404 SLOT_NOT_FOUND for an unknown slot', async () => {
    const res = await h.book(student, `missing-slot-${RUN_ID}`);
    expectProblem(res, 404, 'SLOT_NOT_FOUND');
  });

  it('does not allow deleting a booked slot (409 SLOT_ALREADY_BOOKED)', async () => {
    const res = await request(h.app).delete(`/availability/${slot.id}`).set('Authorization', instructor.auth);
    expectProblem(res, 409, 'SLOT_ALREADY_BOOKED');
  });

  it('allows deleting a free slot (204) and it disappears from the list', async () => {
    const freeSlot = await h.createSlot(instructor, 1);
    const del = await request(h.app).delete(`/availability/${freeSlot.id}`).set('Authorization', instructor.auth);
    expect(del.status).toBe(204);

    const list = await request(h.app).get('/availability').set('Authorization', instructor.auth);
    expect(list.body.map((s) => s.id)).not.toContain(freeSlot.id);
  });

  it('rejects requests without a valid token with 401', async () => {
    const res = await request(h.app).get('/availability').set('Authorization', bearer('not-a-real-token'));
    expectProblem(res, 401, 'UNAUTHORIZED');
  });
});
