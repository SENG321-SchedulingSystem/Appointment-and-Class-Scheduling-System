'use strict';

// AvailRepo (docs/UML_Diagrams.md §3, §5.2): Firestore access for `availabilities`.
// Documents store { id, instructorId, startTime, endTime, status, createdAt }.
// Timestamps are stored as ISO-8601 UTC strings per SRS §3.3 (FR-05, FR-06).
// Concurrency control: createIfNoOverlap and deleteIfAllowed check and write inside
// one Firestore transaction, so a parallel request cannot get in between.

const { FieldValue } = require('firebase-admin/firestore');
const { getDb } = require('../config/firebase');
const { AVAILABILITIES } = require('../config/collections');

function toAvailability(doc) {
  const data = doc.data();
  return {
    id: doc.id,
    instructorId: data.instructorId,
    startTime: data.startTime,
    endTime: data.endTime,
    status: data.status,
  };
}

// Two intervals overlap when a.start < b.end and a.end > b.start.
function overlapping(snap, startTime, endTime) {
  const newStartMs = Date.parse(startTime);
  const newEndMs = Date.parse(endTime);
  return snap.docs
    .map(toAvailability)
    .filter((s) => Date.parse(s.startTime) < newEndMs && Date.parse(s.endTime) > newStartMs);
}

function createAvailabilityRepository(db = getDb) {
  const firestore = () => (typeof db === 'function' ? db() : db);
  const availabilities = () => firestore().collection(AVAILABILITIES);
  const byInstructor = (instructorId) => availabilities().where('instructorId', '==', instructorId);

  return {
    async create({ id, instructorId, startTime, endTime, status = 'AVAILABLE' }) {
      const ref = id ? availabilities().doc(id) : availabilities().doc();
      const slot = { instructorId, startTime, endTime, status };
      await ref.set({ ...slot, createdAt: FieldValue.serverTimestamp() });
      return { id: ref.id, ...slot };
    },

    // Creates an AVAILABLE slot, or returns null when it overlaps an existing slot
    // of the instructor (docs/UML_Diagrams.md §3).
    async createIfNoOverlap({ instructorId, startTime, endTime }) {
      return firestore().runTransaction(async (transaction) => {
        const snap = await transaction.get(byInstructor(instructorId));
        if (overlapping(snap, startTime, endTime).length > 0) return null;

        const ref = availabilities().doc();
        const slot = { instructorId, startTime, endTime, status: 'AVAILABLE' };
        transaction.set(ref, { ...slot, createdAt: FieldValue.serverTimestamp() });
        return { id: ref.id, ...slot };
      });
    },

    async findById(id) {
      const doc = await availabilities().doc(id).get();
      return doc.exists ? toAvailability(doc) : null;
    },

    async findByInstructorId(instructorId, { from, to, status } = {}) {
      const snap = await byInstructor(instructorId).get();
      let slots = snap.docs.map(toAvailability);

      if (status) {
        slots = slots.filter((s) => s.status === status);
      }
      if (from) {
        const fromMs = Date.parse(from);
        slots = slots.filter((s) => Date.parse(s.startTime) >= fromMs);
      }
      if (to) {
        const toMs = Date.parse(to);
        slots = slots.filter((s) => Date.parse(s.endTime) <= toMs);
      }

      slots.sort((a, b) => Date.parse(a.startTime) - Date.parse(b.startTime));
      return slots;
    },

    // Deletes the slot unless `assertDeletable(slot)` throws. It receives null when
    // the slot does not exist. Firestore may run it again when the transaction retries.
    async deleteIfAllowed(id, assertDeletable) {
      await firestore().runTransaction(async (transaction) => {
        const ref = availabilities().doc(id);
        const doc = await transaction.get(ref);
        assertDeletable(doc.exists ? toAvailability(doc) : null);
        transaction.delete(ref);
      });
    },
  };
}

module.exports = { createAvailabilityRepository };
