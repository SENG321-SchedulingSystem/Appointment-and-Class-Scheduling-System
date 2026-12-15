'use strict';

// Student-instructor pairing (FR-04, US-02). Order of checks follows
// docs/UML_Diagrams.md §4: schema (400), existence (404), roles (400).
//
// Listing (US-07, GET /assignments): INSTRUCTOR sees the students assigned to
// them, ADMIN sees every active pairing (STUDENT is rejected by the router guard).
// Each pairing is joined with both users' names and emails into an AssignmentDetail.

const ApiError = require('../errors/ApiError');
const { validateAssignment } = require('../validation/validators');
const { loadUsersById } = require('./userLookup');

function createAssignmentService({ userRepo, assignmentRepo }) {
  return {
    async assign(body, adminId) {
      const errors = validateAssignment(body);
      if (errors.length) throw ApiError.badRequest(errors.join(' '));

      const { studentId, instructorId } = body;
      const [student, instructor] = await Promise.all([
        userRepo.findById(studentId),
        userRepo.findById(instructorId),
      ]);

      if (!student) throw ApiError.notFound(`User ${studentId} does not exist.`);
      if (!instructor) throw ApiError.notFound(`User ${instructorId} does not exist.`);

      if (student.role !== 'STUDENT' || instructor.role !== 'INSTRUCTOR') {
        throw ApiError.badRequest(
          'Role mismatch: studentId must belong to a STUDENT and instructorId to an INSTRUCTOR.',
          'ROLE_MISMATCH',
        );
      }

      return assignmentRepo.upsert({ studentId, instructorId, assignedBy: adminId });
    },

    async list(user) {
      const pairings = user.role === 'ADMIN'
        ? await assignmentRepo.list()
        : await assignmentRepo.listByInstructorId(user.id);

      const users = await loadUsersById(
        userRepo,
        pairings.flatMap(({ studentId, instructorId }) => [studentId, instructorId]),
      );

      return pairings
        .map(({ studentId, instructorId }) => ({
          student: users.get(studentId),
          instructor: users.get(instructorId),
        }))
        // Users are never deleted, so this only guards against inconsistent data:
        // every AssignmentDetail field is required by the contract.
        .filter(({ student, instructor }) => student && instructor)
        .map(({ student, instructor }) => ({
          studentId: student.id,
          studentName: student.name,
          studentEmail: student.email,
          instructorId: instructor.id,
          instructorName: instructor.name,
          instructorEmail: instructor.email,
        }))
        // Grouped by instructor, then alphabetical by student, for a stable list.
        .sort(
          (a, b) =>
            a.instructorName.localeCompare(b.instructorName) ||
            a.studentName.localeCompare(b.studentName) ||
            a.studentId.localeCompare(b.studentId),
        );
    },
  };
}

module.exports = { createAssignmentService };
