// Flow 4: role-based lists (Sprint 4).
//   US-06  "My Appointments" for the student, the booking student's name on
//          the instructor's calendar, and GET /appointments for each role.
//   US-07  "My Students" for the instructor, and GET /assignments for each role.

const { test, expect } = require('@playwright/test');
const {
  adminToken,
  createUser,
  assignStudent,
  addSlot,
  bookSlot,
  login,
  parse,
  listAppointments,
  listAssignments,
} = require('../helpers/api');
const { newUser, dateKey, isoAt } = require('../helpers/data');
const { loginViaUi } = require('../helpers/ui');

// Creates an instructor and a student paired with that instructor.
// Returns the login data and the ids that the backend gave them.
async function setupPair(request, label) {
  const token = await adminToken(request);
  const instructor = newUser('INSTRUCTOR', `${label}-instructor`);
  const student = newUser('STUDENT', `${label}-student`);
  const createdInstructor = await createUser(request, token, instructor);
  const createdStudent = await createUser(request, token, student);
  await assignStudent(request, token, createdStudent.id, createdInstructor.id);
  return {
    instructor: { ...instructor, id: createdInstructor.id },
    student: { ...student, id: createdStudent.id },
  };
}

// The instructor adds a slot and the student books it through the API.
async function bookOneSlot(request, instructor, student, day, from, to) {
  const instructorSession = await login(request, instructor.email, instructor.password);
  const slot = await addSlot(request, instructorSession.token, isoAt(day, from), isoAt(day, to));
  const studentSession = await login(request, student.email, student.password);
  const res = await bookSlot(request, studentSession.token, slot.id);
  expect(res.status()).toBe(201);
  return { slot, instructorSession, studentSession };
}

test.describe('US-06: My Appointments (student screen)', () => {
  test('a student without a booking sees an empty list', async ({ page, request }) => {
    const { student } = await setupPair(request, 'empty-appt');

    await loginViaUi(page, student.email, student.password, '/student');

    const card = page.getByRole('region', { name: 'My Appointments' });
    await expect(card).toBeVisible();
    await expect(card).toContainText('You have no booked appointments yet.');
  });

  test('a booked appointment is listed with the instructor name and marked in the calendar', async ({ page, request }) => {
    const { instructor, student } = await setupPair(request, 'my-appt');
    await bookOneSlot(request, instructor, student, dateKey(3), '10:00', '11:00');

    await loginViaUi(page, student.email, student.password, '/student');

    const card = page.getByRole('region', { name: 'My Appointments' });
    await expect(card).toContainText(`Instructor: ${instructor.name}`);
    await expect(card).toContainText('SCHEDULED');
    await expect(card).not.toContainText('You have no booked appointments yet.');
    // The own-booked slot indicator of the calendar.
    await expect(page.getByTestId('student-booked-slot')).toHaveCount(1);
  });

  test('a student does not see the appointment of another student', async ({ page, request }) => {
    // One instructor with two students; only student A books the slot.
    const token = await adminToken(request);
    const instructor = newUser('INSTRUCTOR', 'other-instructor');
    const studentA = newUser('STUDENT', 'other-a');
    const studentB = newUser('STUDENT', 'other-b');
    const createdInstructor = await createUser(request, token, instructor);
    const createdA = await createUser(request, token, studentA);
    const createdB = await createUser(request, token, studentB);
    await assignStudent(request, token, createdA.id, createdInstructor.id);
    await assignStudent(request, token, createdB.id, createdInstructor.id);
    await bookOneSlot(request, instructor, studentA, dateKey(3), '12:00', '13:00');

    await loginViaUi(page, studentB.email, studentB.password, '/student');

    const card = page.getByRole('region', { name: 'My Appointments' });
    await expect(card).toContainText('You have no booked appointments yet.');
    await expect(page.getByTestId('student-booked-slot')).toHaveCount(0);
  });
});

test.describe('US-06: booking student on the instructor calendar', () => {
  test('a booked slot shows the name of the student who booked it', async ({ page, request }) => {
    const { instructor, student } = await setupPair(request, 'booked-by');
    await bookOneSlot(request, instructor, student, dateKey(3), '15:00', '16:00');

    await loginViaUi(page, instructor.email, instructor.password, '/instructor');
    // Wait until the lists are loaded (the paired student is shown in My Students).
    await expect(page.getByRole('region', { name: 'My Students' })).toContainText(student.name);

    // The calendar shows one week. Go forward until the booked slot is in view.
    const bookedLabel = page
      .getByText(`Booked \u00b7 ${student.name}`)
      .filter({ visible: true });
    for (let week = 0; week < 3 && (await bookedLabel.count()) === 0; week += 1) {
      await page.getByRole('button', { name: 'Next week' }).click();
    }
    await expect(bookedLabel).toHaveCount(1);
  });
});

test.describe('US-07: My Students (instructor screen)', () => {
  test('an instructor without students sees an empty list', async ({ page, request }) => {
    const token = await adminToken(request);
    const instructor = newUser('INSTRUCTOR', 'no-students');
    await createUser(request, token, instructor);

    await loginViaUi(page, instructor.email, instructor.password, '/instructor');

    const card = page.getByRole('region', { name: 'My Students' });
    await expect(card).toBeVisible();
    await expect(card).toContainText('No students assigned yet.');
  });

  test('an instructor sees every assigned student with name and e-mail', async ({ page, request }) => {
    const token = await adminToken(request);
    const instructor = newUser('INSTRUCTOR', 'two-students');
    const studentA = newUser('STUDENT', 'two-a');
    const studentB = newUser('STUDENT', 'two-b');
    const createdInstructor = await createUser(request, token, instructor);
    const createdA = await createUser(request, token, studentA);
    const createdB = await createUser(request, token, studentB);
    await assignStudent(request, token, createdA.id, createdInstructor.id);
    await assignStudent(request, token, createdB.id, createdInstructor.id);

    await loginViaUi(page, instructor.email, instructor.password, '/instructor');

    const card = page.getByRole('region', { name: 'My Students' });
    await expect(card).toContainText(studentA.name);
    await expect(card).toContainText(studentA.email);
    await expect(card).toContainText(studentB.name);
    await expect(card).toContainText(studentB.email);
  });

  test('a student who is moved to another instructor leaves the old list', async ({ page, request }) => {
    const token = await adminToken(request);
    const oldInstructor = newUser('INSTRUCTOR', 'old-instructor');
    const newInstructor = newUser('INSTRUCTOR', 'new-instructor');
    const student = newUser('STUDENT', 'moved');
    const createdOld = await createUser(request, token, oldInstructor);
    const createdNew = await createUser(request, token, newInstructor);
    const createdStudent = await createUser(request, token, student);
    await assignStudent(request, token, createdStudent.id, createdOld.id);
    await assignStudent(request, token, createdStudent.id, createdNew.id);

    await loginViaUi(page, oldInstructor.email, oldInstructor.password, '/instructor');
    await expect(page.getByRole('region', { name: 'My Students' })).toContainText(
      'No students assigned yet.',
    );
  });
});

test.describe('GET /appointments (API)', () => {
  test('a student gets own appointments with instructor details, ordered by start time', async ({ request }) => {
    const { instructor, student } = await setupPair(request, 'api-appt');
    const instructorSession = await login(request, instructor.email, instructor.password);
    const studentSession = await login(request, student.email, student.password);
    const day = dateKey(3);
    // The later slot is created and booked first, to prove the ordering.
    const late = await addSlot(request, instructorSession.token, isoAt(day, '15:00'), isoAt(day, '16:00'));
    const early = await addSlot(request, instructorSession.token, isoAt(day, '09:00'), isoAt(day, '10:00'));
    expect((await bookSlot(request, studentSession.token, late.id)).status()).toBe(201);
    expect((await bookSlot(request, studentSession.token, early.id)).status()).toBe(201);

    const res = await listAppointments(request, studentSession.token);
    expect(res.status()).toBe(200);
    const list = await parse(res);
    expect(list).toHaveLength(2);
    expect(list.map((a) => a.availabilityId)).toEqual([early.id, late.id]);
    for (const appointment of list) {
      expect(appointment.studentId).toBe(student.id);
      expect(appointment.instructorId).toBe(instructor.id);
      expect(appointment.instructorName).toBe(instructor.name);
      expect(appointment.status).toBe('SCHEDULED');
    }
  });

  test('an instructor gets the booked slots with the student details', async ({ request }) => {
    const { instructor, student } = await setupPair(request, 'api-instr');
    const { instructorSession, slot } = await bookOneSlot(request, instructor, student, dateKey(3), '10:00', '11:00');

    const res = await listAppointments(request, instructorSession.token);
    expect(res.status()).toBe(200);
    const list = await parse(res);
    expect(list).toHaveLength(1);
    expect(list[0].availabilityId).toBe(slot.id);
    expect(list[0].studentId).toBe(student.id);
    expect(list[0].studentName).toBe(student.name);
    expect(list[0].studentEmail).toBe(student.email);
  });

  test('an unpaired student with no booking gets an empty list', async ({ request }) => {
    const token = await adminToken(request);
    const student = newUser('STUDENT', 'api-empty');
    await createUser(request, token, student);
    const session = await login(request, student.email, student.password);

    const res = await listAppointments(request, session.token);
    expect(res.status()).toBe(200);
    expect(await parse(res)).toEqual([]);
  });

  test('the from and to filters limit the list', async ({ request }) => {
    const { instructor, student } = await setupPair(request, 'api-filter');
    const { studentSession } = await bookOneSlot(request, instructor, student, dateKey(3), '10:00', '11:00');

    // A window that ends before the appointment: empty.
    const before = await listAppointments(request, studentSession.token, `?to=${encodeURIComponent(isoAt(dateKey(1), '23:00'))}`);
    expect(before.status()).toBe(200);
    expect(await parse(before)).toEqual([]);

    // A window around the appointment: one item.
    const around = await listAppointments(
      request,
      studentSession.token,
      `?from=${encodeURIComponent(isoAt(dateKey(3), '00:00'))}&to=${encodeURIComponent(isoAt(dateKey(3), '23:00'))}`,
    );
    expect(around.status()).toBe(200);
    expect(await parse(around)).toHaveLength(1);
  });

  test('an invalid date filter is refused with 400', async ({ request }) => {
    const { student } = await setupPair(request, 'api-bad-filter');
    const session = await login(request, student.email, student.password);

    const res = await listAppointments(request, session.token, '?from=not-a-date');
    expect(res.status()).toBe(400);
    expect((await parse(res)).code).toBe('VALIDATION_ERROR');
  });

  test('an administrator gets 403 FORBIDDEN', async ({ request }) => {
    const res = await listAppointments(request, await adminToken(request));
    expect(res.status()).toBe(403);
    expect((await parse(res)).code).toBe('FORBIDDEN');
  });

  test('a request without a token gets 401', async ({ request }) => {
    const res = await listAppointments(request, null);
    expect(res.status()).toBe(401);
  });
});

test.describe('GET /assignments (API)', () => {
  test('an instructor gets only own students', async ({ request }) => {
    const { instructor, student } = await setupPair(request, 'api-assign');
    // A second pair that must not appear in the first instructor's list.
    const other = await setupPair(request, 'api-assign-other');
    const session = await login(request, instructor.email, instructor.password);

    const res = await listAssignments(request, session.token);
    expect(res.status()).toBe(200);
    const list = await parse(res);
    expect(list).toHaveLength(1);
    expect(list[0].studentId).toBe(student.id);
    expect(list[0].studentName).toBe(student.name);
    expect(list[0].studentEmail).toBe(student.email);
    expect(list[0].instructorId).toBe(instructor.id);
    expect(list.some((a) => a.studentId === other.student.id)).toBe(false);
  });

  test('an administrator gets the pairings of all instructors', async ({ request }) => {
    const first = await setupPair(request, 'api-admin-1');
    const second = await setupPair(request, 'api-admin-2');

    const res = await listAssignments(request, await adminToken(request));
    expect(res.status()).toBe(200);
    const list = await parse(res);
    const pairs = list.map((a) => `${a.studentId}:${a.instructorId}`);
    expect(pairs).toContain(`${first.student.id}:${first.instructor.id}`);
    expect(pairs).toContain(`${second.student.id}:${second.instructor.id}`);
  });

  test('a student gets 403', async ({ request }) => {
    const { student } = await setupPair(request, 'api-assign-student');
    const session = await login(request, student.email, student.password);

    const res = await listAssignments(request, session.token);
    expect(res.status()).toBe(403);
    expect((await parse(res)).code).toBe('FORBIDDEN');
  });

  test('a request without a token gets 401', async ({ request }) => {
    const res = await listAssignments(request, null);
    expect(res.status()).toBe(401);
  });
});
