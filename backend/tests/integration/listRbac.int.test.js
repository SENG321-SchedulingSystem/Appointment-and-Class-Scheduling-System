'use strict';

// Integration test (Firestore Emulator): GET /appointments (US-06) and GET /assignments (US-07)
// with real Firestore queries and role-based access control (RBAC).
//
// Data created in beforeAll (every run gets its own users):
//   instructor X: students A and B       instructor Y: student C       instructor Z: no students
//   student D: not paired
//   X has two booked slots (A at index 0, B at index 1), Y has one booked slot (C).

const { closeFirestore, request, expectProblem, createHarness } = require('./harness');

describe('Integration (Firestore Emulator): GET /appointments and GET /assignments (RBAC)', () => {
  let h;
  let X;
  let Y;
  let Z;
  let A;
  let B;
  let C;
  let D;
  let slotA;
  let slotB;
  let slotC;
  let bookingA;

  const get = (path, user) => request(h.app).get(path).set('Authorization', user.auth);

  afterAll(closeFirestore);

  beforeAll(async () => {
    h = await createHarness();
    X = await h.createUser('instructor-x', 'INSTRUCTOR');
    Y = await h.createUser('instructor-y', 'INSTRUCTOR');
    Z = await h.createUser('instructor-z', 'INSTRUCTOR');
    A = await h.createUser('student-a', 'STUDENT');
    B = await h.createUser('student-b', 'STUDENT');
    C = await h.createUser('student-c', 'STUDENT');
    D = await h.createUser('student-d', 'STUDENT');

    for (const [student, instructor] of [[A, X], [B, X], [C, Y]]) {
      expect((await h.assign(student, instructor)).status).toBe(201);
    }

    slotA = await h.createSlot(X, 0);
    slotB = await h.createSlot(X, 1);
    slotC = await h.createSlot(Y, 0);

    bookingA = await h.book(A, slotA.id);
    expect(bookingA.status).toBe(201);
    expect((await h.book(B, slotB.id)).status).toBe(201);
    expect((await h.book(C, slotC.id)).status).toBe(201);
  });

  describe('GET /appointments', () => {
    it('shows a student only their own appointment, with slot times and names', async () => {
      const res = await get('/appointments', A);
      expect(res.status).toBe(200);
      expect(res.body).toHaveLength(1);
      expect(res.body[0]).toEqual({
        id: bookingA.body.id,
        availabilityId: slotA.id,
        studentId: A.id,
        status: 'SCHEDULED',
        instructorId: X.id,
        instructorName: X.name,
        studentName: A.name,
        studentEmail: A.email,
        startTime: slotA.startTime,
        endTime: slotA.endTime,
      });
    });

    it("does not show a student another student's appointment (A and B share an instructor)", async () => {
      const res = await get('/appointments', B);
      expect(res.status).toBe(200);
      expect(res.body).toHaveLength(1);
      expect(res.body[0]).toMatchObject({ studentId: B.id, availabilityId: slotB.id });
    });

    it('answers 200 with an empty list for a student without appointments', async () => {
      const res = await get('/appointments', D);
      expect(res.status).toBe(200);
      expect(res.body).toEqual([]);
    });

    it('shows the instructor the appointments on their own slots, with the booked-by student, ordered by start time', async () => {
      const res = await get('/appointments', X);
      expect(res.status).toBe(200);
      expect(res.body.map((a) => [a.availabilityId, a.studentId, a.studentName])).toEqual([
        [slotA.id, A.id, A.name],
        [slotB.id, B.id, B.name],
      ]);
      expect(res.body.every((a) => a.instructorId === X.id)).toBe(true);
    });

    it("does not show an instructor another instructor's appointments", async () => {
      const res = await get('/appointments', Y);
      expect(res.status).toBe(200);
      expect(res.body.map((a) => a.studentId)).toEqual([C.id]);
    });

    it('answers 200 with an empty list for an instructor without bookings', async () => {
      const res = await get('/appointments', Z);
      expect(res.status).toBe(200);
      expect(res.body).toEqual([]);
    });

    it('rejects the admin with 403 FORBIDDEN', async () => {
      const res = await request(h.app).get('/appointments').set('Authorization', h.adminAuth);
      expectProblem(res, 403, 'FORBIDDEN');
    });

    it('rejects a request without a token with 401 UNAUTHORIZED', async () => {
      const res = await request(h.app).get('/appointments');
      expectProblem(res, 401, 'UNAUTHORIZED');
    });

    it('filters by from / to (slot times)', async () => {
      const hour = 3600 * 1000;
      const around = {
        from: new Date(Date.parse(slotA.startTime) - hour).toISOString(),
        to: new Date(Date.parse(slotA.endTime) + hour).toISOString(),
      };
      const inside = await request(h.app).get('/appointments').query(around).set('Authorization', A.auth);
      expect(inside.status).toBe(200);
      expect(inside.body).toHaveLength(1);

      const after = await request(h.app)
        .get('/appointments')
        .query({ from: new Date(Date.parse(slotA.endTime) + hour).toISOString() })
        .set('Authorization', A.auth);
      expect(after.status).toBe(200);
      expect(after.body).toEqual([]);
    });

    it('rejects an invalid from with 400', async () => {
      const res = await request(h.app).get('/appointments').query({ from: 'yesterday' }).set('Authorization', A.auth);
      expectProblem(res, 400, 'VALIDATION_ERROR');
    });
  });

  describe('GET /assignments', () => {
    it('shows an instructor only their own students, sorted by name', async () => {
      const res = await get('/assignments', X);
      expect(res.status).toBe(200);
      expect(res.body).toEqual([
        {
          studentId: A.id,
          studentName: A.name,
          studentEmail: A.email,
          instructorId: X.id,
          instructorName: X.name,
          instructorEmail: X.email,
        },
        {
          studentId: B.id,
          studentName: B.name,
          studentEmail: B.email,
          instructorId: X.id,
          instructorName: X.name,
          instructorEmail: X.email,
        },
      ]);
    });

    it("does not show an instructor another instructor's students", async () => {
      const res = await get('/assignments', Y);
      expect(res.status).toBe(200);
      expect(res.body.map((p) => p.studentId)).toEqual([C.id]);
    });

    it('answers 200 with an empty list for an instructor without students', async () => {
      const res = await get('/assignments', Z);
      expect(res.status).toBe(200);
      expect(res.body).toEqual([]);
    });

    it('shows the admin every pairing (and not the unpaired student)', async () => {
      const res = await request(h.app).get('/assignments').set('Authorization', h.adminAuth);
      expect(res.status).toBe(200);
      const pairs = new Map(res.body.map((p) => [p.studentId, p.instructorId]));
      expect(pairs.get(A.id)).toBe(X.id);
      expect(pairs.get(B.id)).toBe(X.id);
      expect(pairs.get(C.id)).toBe(Y.id);
      expect(pairs.has(D.id)).toBe(false);
    });

    it('rejects a student with 403 FORBIDDEN', async () => {
      expectProblem(await get('/assignments', A), 403, 'FORBIDDEN');
    });

    it('rejects a request without a token with 401 UNAUTHORIZED', async () => {
      expectProblem(await request(h.app).get('/assignments'), 401, 'UNAUTHORIZED');
    });

    // Last on purpose: it changes the pairings created above.
    it('moves a student to the new instructor when the admin re-assigns them', async () => {
      const reassigned = await h.assign(B, Y);
      expect(reassigned.status).toBe(201);

      const x = await get('/assignments', X);
      expect(x.body.map((p) => p.studentId)).toEqual([A.id]);

      const y = await get('/assignments', Y);
      expect(y.body.map((p) => p.studentId).sort()).toEqual([B.id, C.id].sort());
    });
  });
});
