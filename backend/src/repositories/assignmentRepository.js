'use strict';

// PairingRepo (docs/UML_Diagrams.md §4): one document per student,
// assignments/{studentId} = { studentId, instructorId, assignedBy, assignedAt }.
// Keying by studentId makes "one active instructor per student" structural:
// a new assignment overwrites the previous one.

const { FieldValue } = require('firebase-admin/firestore');
const { getDb } = require('../config/firebase');
const { ASSIGNMENTS } = require('../config/collections');

const toAssignment = (doc) => {
  const { studentId, instructorId } = doc.data();
  return { studentId, instructorId };
};

function createAssignmentRepository(db = getDb) {
  const assignments = () => (typeof db === 'function' ? db() : db).collection(ASSIGNMENTS);

  return {
    async upsert({ studentId, instructorId, assignedBy }) {
      await assignments().doc(studentId).set({
        studentId,
        instructorId,
        assignedBy,
        assignedAt: FieldValue.serverTimestamp(),
      });
      return { studentId, instructorId };
    },

    async findByStudentId(studentId) {
      const doc = await assignments().doc(studentId).get();
      if (!doc.exists) return null;
      const { instructorId } = doc.data();
      return { studentId, instructorId };
    },

    // GET /assignments (US-07): every document is an active pairing.
    async list() {
      const snap = await assignments().get();
      return snap.docs.map(toAssignment);
    },

    async listByInstructorId(instructorId) {
      const snap = await assignments().where('instructorId', '==', instructorId).get();
      return snap.docs.map(toAssignment);
    },
  };
}

module.exports = { createAssignmentRepository };
