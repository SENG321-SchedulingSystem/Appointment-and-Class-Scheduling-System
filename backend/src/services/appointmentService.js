'use strict';

// AppointmentEngine (docs/UML_Diagrams.md §2, docs/Architecture.md):
// Handles student appointment booking with transactional concurrency control (US-05, FR-08).
// Rules:
// 1. Authenticated as STUDENT (enforced at router guard).
// 2. Validate NewAppointment schema ({ availabilityId }) (400).
// 3. Atomically check existence (404), pairing with instructor (403), and AVAILABLE status (409).
// 4. Create appointment with status SCHEDULED, lock slot as BOOKED (201).
//
// Listing (US-06, GET /appointments): STUDENT sees the appointments they booked,
// INSTRUCTOR sees the appointments booked on their own slots (ADMIN is rejected
// by the router guard). Optional `from` / `to` bound the slot's startTime / endTime.
// Each appointment is joined with its slot times and participant names into an
// AppointmentDetail, ordered by startTime ascending.

const ApiError = require('../errors/ApiError');
const { validateNewAppointment, validateAppointmentQuery } = require('../validation/validators');
const { loadUsersById } = require('./userLookup');

function inRange(slot, from, to) {
  if (from && Date.parse(slot.startTime) < Date.parse(from)) return false;
  if (to && Date.parse(slot.endTime) > Date.parse(to)) return false;
  return true;
}

function createAppointmentService({ appointmentRepo, availabilityRepo, userRepo }) {
  // [{ appointment, slot }] for the slots of one instructor, already filtered by from/to.
  async function instructorAppointments(instructorId, { from, to }) {
    const slots = await availabilityRepo.findByInstructorId(instructorId, { from, to });
    const slotsById = new Map(slots.map((slot) => [slot.id, slot]));
    if (slotsById.size === 0) return [];

    const appointments = await appointmentRepo.listByAvailabilityIds([...slotsById.keys()]);
    return appointments.map((appointment) => ({ appointment, slot: slotsById.get(appointment.availabilityId) }));
  }

  async function studentAppointments(studentId, { from, to }) {
    const appointments = await appointmentRepo.listByStudentId(studentId);
    const slots = await Promise.all(appointments.map((a) => availabilityRepo.findById(a.availabilityId)));
    return appointments
      .map((appointment, i) => ({ appointment, slot: slots[i] }))
      .filter(({ slot }) => slot && inRange(slot, from, to));
  }

  return {
    async bookAppointment(studentId, body) {
      const errors = validateNewAppointment(body);
      if (errors.length) {
        throw ApiError.badRequest(errors.join(' '));
      }

      return appointmentRepo.bookAppointment({
        studentId,
        availabilityId: body.availabilityId,
      });
    },

    async listAppointments(user, query = {}) {
      const errors = validateAppointmentQuery(query);
      if (errors.length) {
        throw ApiError.badRequest(errors.join(' '));
      }

      const range = { from: query.from, to: query.to };
      const rows = user.role === 'INSTRUCTOR'
        ? await instructorAppointments(user.id, range)
        : await studentAppointments(user.id, range);

      const users = await loadUsersById(
        userRepo,
        rows.flatMap(({ appointment, slot }) => [appointment.studentId, slot.instructorId]),
      );

      return rows
        .map(({ appointment, slot }) => ({
          appointment,
          slot,
          student: users.get(appointment.studentId),
          instructor: users.get(slot.instructorId),
        }))
        // Users are never deleted, so this only guards against inconsistent data:
        // every AppointmentDetail field is required by the contract.
        .filter(({ student, instructor }) => student && instructor)
        .map(({ appointment, slot, student, instructor }) => ({
          id: appointment.id,
          availabilityId: appointment.availabilityId,
          studentId: appointment.studentId,
          status: appointment.status,
          instructorId: slot.instructorId,
          instructorName: instructor.name,
          studentName: student.name,
          studentEmail: student.email,
          startTime: slot.startTime,
          endTime: slot.endTime,
        }))
        .sort((a, b) => Date.parse(a.startTime) - Date.parse(b.startTime) || a.id.localeCompare(b.id));
    },
  };
}

module.exports = { createAppointmentService };
