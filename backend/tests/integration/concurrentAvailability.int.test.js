'use strict';

// Integration test (Firestore Emulator): parallel requests on availability slots (US-03, FR-05, FR-06).
// 1. DELETE /availability/{id} against POST /appointments: exactly one of them may succeed.
// 2. Parallel POST /availability for the same time: only one slot may be created.

const { closeFirestore, createHarness, request, slotTime } = require('./harness');
const { createAppointmentRepository } = require('../../src/repositories/appointmentRepository');
const { createAvailabilityRepository } = require('../../src/repositories/availabilityRepository');

const DELETE_ROUNDS = 15;
// Few rounds: the emulator needs about 3 seconds to resolve each write conflict.
const OVERLAP_ROUNDS = 3;
const wait = (ms) => new Promise((resolve) => { setTimeout(resolve, ms); });

describe('Integration (Firestore Emulator): parallel requests on availability slots', () => {
  let h;
  let instructor;
  let student;
  let appointmentRepo;
  let availabilityRepo;

  afterAll(closeFirestore);

  beforeAll(async () => {
    h = await createHarness();
    appointmentRepo = createAppointmentRepository();
    availabilityRepo = createAvailabilityRepository();
    instructor = await h.createUser('instructor', 'INSTRUCTOR');
    student = await h.createUser('student', 'STUDENT');
    expect((await h.assign(student, instructor)).status).toBe(201);
  });

  it('a slot is either booked or deleted, never both', async () => {
    for (let round = 0; round < DELETE_ROUNDS; round += 1) {
      const slot = await h.createSlot(instructor, round);

      // The delete starts a little later each round, to hit different moments of the booking.
      const [booking, deletion] = await Promise.all([
        h.book(student, slot.id),
        wait(round * 2).then(() =>
          request(h.app).delete(`/availability/${slot.id}`).set('Authorization', instructor.auth)),
      ]);

      const stored = await appointmentRepo.listByAvailabilityIds([slot.id]);
      const slotAfter = await availabilityRepo.findById(slot.id);

      if (booking.status === 201) {
        expect(deletion.status).toBe(409);
        expect(deletion.body.code).toBe('SLOT_ALREADY_BOOKED');
        expect(slotAfter.status).toBe('BOOKED');
        expect(stored).toHaveLength(1);
      } else {
        expect(booking.status).toBe(404);
        expect(booking.body.code).toBe('SLOT_NOT_FOUND');
        expect(deletion.status).toBe(204);
        expect(slotAfter).toBeNull();
        expect(stored).toHaveLength(0);
      }
    }
  });

  it('parallel requests for the same time create one slot, the others answer 400 SLOT_OVERLAP', async () => {
    // A separate instructor without any slots, so the overlap query starts empty.
    const other = await h.createUser('instructor-overlap', 'INSTRUCTOR');

    for (let round = 0; round < OVERLAP_ROUNDS; round += 1) {
      const responses = await Promise.all(
        [1, 2, 3].map(() =>
          request(h.app).post('/availability').set('Authorization', other.auth).send(slotTime(round))),
      );

      expect(responses.map((r) => r.status).sort((a, b) => a - b)).toEqual([201, 400, 400]);
      for (const rejected of responses.filter((r) => r.status === 400)) {
        expect(rejected.body.code).toBe('SLOT_OVERLAP');
      }
      expect(await availabilityRepo.findByInstructorId(other.id)).toHaveLength(round + 1);
    }
  });
});
