'use strict';

const { createAvailabilityRepository } = require('../src/repositories/availabilityRepository');

function fakeFirestore() {
  const store = new Map();
  let seq = 0;

  return {
    store,
    collection: (col) => ({
      doc: (id) => {
        const docId = id || `gen_${++seq}`;
        return {
          id: docId,
          async set(data) {
            store.set(`${col}/${docId}`, { id: docId, ...data });
          },
          async get() {
            const data = store.get(`${col}/${docId}`);
            return { exists: Boolean(data), id: docId, data: () => data };
          },
          async delete() {
            store.delete(`${col}/${docId}`);
          },
        };
      },
      where: (field, op, val) => ({
        async get() {
          const docs = [...store.entries()]
            .filter(([key]) => key.startsWith(`${col}/`))
            .map(([, data]) => data)
            .filter((d) => (op === '==' ? d[field] === val : true))
            .map((data) => ({
              id: data.id,
              data: () => data,
            }));
          return { docs, empty: docs.length === 0 };
        },
      }),
    }),
  };
}

const baseDate = new Date(Date.now() + 24 * 60 * 60 * 1000);
const futureIso = (dayOffset, hour, minute = 0) =>
  new Date(
    Date.UTC(baseDate.getUTCFullYear(), baseDate.getUTCMonth(), baseDate.getUTCDate() + dayOffset, hour, minute, 0),
  ).toISOString();

describe('Firestore availabilityRepository', () => {
  test('create and findById', async () => {
    const db = fakeFirestore();
    const repo = createAvailabilityRepository(db);

    const created = await repo.create({
      instructorId: 'inst_1',
      startTime: futureIso(0, 10),
      endTime: futureIso(0, 11),
      status: 'AVAILABLE',
    });

    expect(created.id).toBeDefined();
    expect(created.instructorId).toBe('inst_1');

    const found = await repo.findById(created.id);
    expect(found).toEqual(created);

    const notFound = await repo.findById('nonexistent');
    expect(notFound).toBeNull();
  });

  test('create with specific id', async () => {
    const db = fakeFirestore();
    const repo = createAvailabilityRepository(db);

    const created = await repo.create({
      id: 'custom_avail_id',
      instructorId: 'inst_1',
      startTime: futureIso(0, 10),
      endTime: futureIso(0, 11),
    });

    expect(created.id).toBe('custom_avail_id');
    const found = await repo.findById('custom_avail_id');
    expect(found).toMatchObject({ id: 'custom_avail_id', instructorId: 'inst_1' });
  });

  test('findByInstructorId with date and status filters, sorted by startTime', async () => {
    const db = fakeFirestore();
    const repo = createAvailabilityRepository(db);

    await repo.create({
      instructorId: 'inst_1',
      startTime: futureIso(2, 10),
      endTime: futureIso(2, 11),
      status: 'AVAILABLE',
    });
    await repo.create({
      instructorId: 'inst_1',
      startTime: futureIso(0, 10),
      endTime: futureIso(0, 11),
      status: 'AVAILABLE',
    });
    await repo.create({
      instructorId: 'inst_1',
      startTime: futureIso(1, 10),
      endTime: futureIso(1, 11),
      status: 'BOOKED',
    });

    // Check sorting
    const allSlots = await repo.findByInstructorId('inst_1');
    expect(allSlots).toHaveLength(3);
    expect(allSlots[0].startTime).toBe(futureIso(0, 10));
    expect(allSlots[1].startTime).toBe(futureIso(1, 10));
    expect(allSlots[2].startTime).toBe(futureIso(2, 10));

    // Status filter
    const bookedOnly = await repo.findByInstructorId('inst_1', { status: 'BOOKED' });
    expect(bookedOnly).toHaveLength(1);
    expect(bookedOnly[0].status).toBe('BOOKED');

    // Date range filter
    const inRange = await repo.findByInstructorId('inst_1', {
      from: futureIso(1, 0),
      to: futureIso(1, 23, 59),
    });
    expect(inRange).toHaveLength(1);
    expect(inRange[0].startTime).toBe(futureIso(1, 10));
  });

  test('findOverlapping intervals for instructor', async () => {
    const db = fakeFirestore();
    const repo = createAvailabilityRepository(db);

    await repo.create({
      instructorId: 'inst_1',
      startTime: futureIso(0, 10),
      endTime: futureIso(0, 12),
    });

    // Completely before: 08:00 - 10:00 (no overlap)
    expect(await repo.findOverlapping('inst_1', futureIso(0, 8), futureIso(0, 10))).toHaveLength(0);

    // Completely after: 12:00 - 14:00 (no overlap)
    expect(await repo.findOverlapping('inst_1', futureIso(0, 12), futureIso(0, 14))).toHaveLength(0);

    // Overlapping start: 09:00 - 11:00
    expect(await repo.findOverlapping('inst_1', futureIso(0, 9), futureIso(0, 11))).toHaveLength(1);

    // Overlapping end: 11:00 - 13:00
    expect(await repo.findOverlapping('inst_1', futureIso(0, 11), futureIso(0, 13))).toHaveLength(1);

    // Completely inside: 10:30 - 11:30
    expect(await repo.findOverlapping('inst_1', futureIso(0, 10, 30), futureIso(0, 11, 30))).toHaveLength(1);

    // Different instructor (inst_2) has no overlap
    expect(await repo.findOverlapping('inst_2', futureIso(0, 10), futureIso(0, 12))).toHaveLength(0);
  });

  test('deleteById removes document', async () => {
    const db = fakeFirestore();
    const repo = createAvailabilityRepository(db);

    const slot = await repo.create({
      instructorId: 'inst_1',
      startTime: futureIso(0, 10),
      endTime: futureIso(0, 11),
    });

    await repo.deleteById(slot.id);
    expect(await repo.findById(slot.id)).toBeNull();
  });
});
