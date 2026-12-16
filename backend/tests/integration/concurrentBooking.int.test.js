'use strict';

// Integration test (Firestore Emulator): concurrency control of POST /appointments (US-05, FR-08).
// Several students fire a booking for the SAME slot at the same moment. The Firestore transaction
// must let exactly one request win (201) and answer all others with 409 SLOT_UNAVAILABLE.

const { closeFirestore, createHarness } = require('./harness');
const { createAppointmentRepository } = require('../../src/repositories/appointmentRepository');
const { createAvailabilityRepository } = require('../../src/repositories/availabilityRepository');

describe('Integration (Firestore Emulator): concurrent booking of one slot', () => {
  let h;
  let instructor;
  let students;
  let appointmentRepo;
  let availabilityRepo;
  let nextSlotIndex = 0;

  afterAll(closeFirestore);

  beforeAll(async () => {
    h = await createHarness();
    appointmentRepo = createAppointmentRepository();
    availabilityRepo = createAvailabilityRepository();
    instructor = await h.createUser('instructor', 'INSTRUCTOR');
    students = [];
    for (const label of ['student-a', 'student-b', 'student-c']) {
      const student = await h.createUser(label, 'STUDENT');
      const paired = await h.assign(student, instructor);
      expect(paired.status).toBe(201);
      students.push(student);
    }
  });

  // Fires one booking per student at once, then checks the database as well as the responses.
  async function race(contenders) {
    const slot = await h.createSlot(instructor, nextSlotIndex++);
    const responses = await Promise.all(contenders.map((student) => h.book(student, slot.id)));

    const statuses = responses.map((r) => r.status).sort((a, b) => a - b);
    expect(statuses).toEqual([201, ...Array(contenders.length - 1).fill(409)]);

    const winner = responses.find((r) => r.status === 201);
    expect(winner.body).toMatchObject({ availabilityId: slot.id, status: 'SCHEDULED' });

    for (const loser of responses.filter((r) => r.status === 409)) {
      expect(loser.headers['content-type']).toMatch(/application\/problem\+json/);
      expect(loser.body).toMatchObject({ status: 409, code: 'SLOT_UNAVAILABLE' });
    }

    // Firestore holds exactly one appointment for the slot, and the slot is BOOKED.
    const stored = await appointmentRepo.listByAvailabilityIds([slot.id]);
    expect(stored).toHaveLength(1);
    expect(stored[0].id).toBe(winner.body.id);
    expect((await availabilityRepo.findById(slot.id)).status).toBe('BOOKED');

    return { slot, winner };
  }

  it('two students race for one slot: one 201 and one 409 SLOT_UNAVAILABLE', async () => {
    await race([students[0], students[1]]);
  });

  it('three students race for one slot: one 201 and two 409 SLOT_UNAVAILABLE', async () => {
    await race(students);
  });

  it('a later attempt on the booked slot still answers 409 and creates no second appointment', async () => {
    const { slot } = await race([students[0], students[1]]);

    const late = await h.book(students[2], slot.id);
    expect(late.status).toBe(409);
    expect(late.body.code).toBe('SLOT_UNAVAILABLE');
    expect(await appointmentRepo.listByAvailabilityIds([slot.id])).toHaveLength(1);
  });

  it('races on different slots do not block each other (every slot gets its own winner)', async () => {
    const slotA = await h.createSlot(instructor, nextSlotIndex++);
    const slotB = await h.createSlot(instructor, nextSlotIndex++);

    const [a, b] = await Promise.all([h.book(students[0], slotA.id), h.book(students[1], slotB.id)]);
    expect(a.status).toBe(201);
    expect(b.status).toBe(201);
    expect(a.body.id).not.toBe(b.body.id);
  });
});
