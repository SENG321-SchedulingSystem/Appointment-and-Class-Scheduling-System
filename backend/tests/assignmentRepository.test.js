'use strict';

const { createAssignmentRepository } = require('../src/repositories/assignmentRepository');

function fakeFirestore() {
  const store = new Map();
  const docsOf = (col) =>
    [...store.entries()]
      .filter(([key]) => key.startsWith(`${col}/`))
      .map(([, data]) => ({ data: () => data }));
  return {
    store,
    collection: (col) => ({
      doc: (id) => ({
        async set(data) {
          store.set(`${col}/${id}`, data);
        },
        async get() {
          const data = store.get(`${col}/${id}`);
          return { exists: Boolean(data), data: () => data };
        },
      }),
      async get() {
        return { docs: docsOf(col) };
      },
      where: (field, op, val) => ({
        async get() {
          return { docs: docsOf(col).filter((d) => d.data()[field] === val) };
        },
      }),
    }),
  };
}

describe('Firestore assignmentRepository', () => {
  test('upsert writes assignments/{studentId}; a second upsert replaces it', async () => {
    const db = fakeFirestore();
    const repo = createAssignmentRepository(db);

    await repo.upsert({ studentId: 's1', instructorId: 'i1', assignedBy: 'a1' });
    const result = await repo.upsert({ studentId: 's1', instructorId: 'i2', assignedBy: 'a1' });

    expect(result).toEqual({ studentId: 's1', instructorId: 'i2' });
    expect(db.store.size).toBe(1);
    expect(db.store.get('assignments/s1')).toMatchObject({ studentId: 's1', instructorId: 'i2', assignedBy: 'a1' });
    expect(await repo.findByStudentId('s1')).toEqual({ studentId: 's1', instructorId: 'i2' });
    expect(await repo.findByStudentId('nope')).toBeNull();
  });

  test('list returns every pairing; listByInstructorId only that instructor\'s', async () => {
    const db = fakeFirestore();
    const repo = createAssignmentRepository(db);

    expect(await repo.list()).toEqual([]);

    await repo.upsert({ studentId: 's1', instructorId: 'i1', assignedBy: 'a1' });
    await repo.upsert({ studentId: 's2', instructorId: 'i2', assignedBy: 'a1' });
    await repo.upsert({ studentId: 's3', instructorId: 'i1', assignedBy: 'a1' });

    expect(await repo.list()).toEqual([
      { studentId: 's1', instructorId: 'i1' },
      { studentId: 's2', instructorId: 'i2' },
      { studentId: 's3', instructorId: 'i1' },
    ]);
    expect(await repo.listByInstructorId('i1')).toEqual([
      { studentId: 's1', instructorId: 'i1' },
      { studentId: 's3', instructorId: 'i1' },
    ]);
    expect(await repo.listByInstructorId('nobody')).toEqual([]);
  });
});
