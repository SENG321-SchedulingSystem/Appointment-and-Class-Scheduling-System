// Flow 3: the instructor adds availability slots (US-03), the student books
// one (US-05) and a second booking of the same slot is refused with 409.

const { test, expect } = require('@playwright/test');
const {
  adminToken,
  createUser,
  assignStudent,
  addSlot,
  bookSlot,
  listSlots,
  login,
  parse,
} = require('../helpers/api');
const { newUser, dateKey, isoAt } = require('../helpers/data');
const { loginViaUi } = require('../helpers/ui');

// Creates a new instructor and a student paired with that instructor.
async function setupPair(request, label) {
  const token = await adminToken(request);
  const instructor = newUser('INSTRUCTOR', `${label}-instructor`);
  const student = newUser('STUDENT', `${label}-student`);
  const createdInstructor = await createUser(request, token, instructor);
  const createdStudent = await createUser(request, token, student);
  await assignStudent(request, token, createdStudent.id, createdInstructor.id);
  return { instructor, student };
}

test.describe('Instructor availability', () => {
  test('instructor adds a slot through the form', async ({ page, request }) => {
    const { instructor } = await setupPair(request, 'add');
    const day = dateKey(3);

    await loginViaUi(page, instructor.email, instructor.password, '/instructor');
    await page.locator('#desktop-slot-date').fill(day);
    await page.locator('#desktop-slot-start').fill('10:00');
    await page.locator('#desktop-slot-end').fill('11:00');
    await page.getByRole('button', { name: 'Add slot' }).click();

    await expect(page.getByRole('status')).toContainText('Slot added');

    // The backend now holds exactly this slot for the instructor.
    const session = await login(request, instructor.email, instructor.password);
    const slots = await parse(await listSlots(request, session.token));
    expect(slots).toHaveLength(1);
    expect(new Date(slots[0].startTime).getTime()).toBe(new Date(isoAt(day, '10:00')).getTime());
    expect(slots[0].status).toBe('AVAILABLE');
  });

  test('a slot that starts in the past is rejected', async ({ page, request }) => {
    const { instructor } = await setupPair(request, 'past');

    await loginViaUi(page, instructor.email, instructor.password, '/instructor');
    await page.locator('#desktop-slot-date').fill(dateKey(-1));
    await page.locator('#desktop-slot-start').fill('10:00');
    await page.locator('#desktop-slot-end').fill('11:00');
    await page.getByRole('button', { name: 'Add slot' }).click();

    await expect(page.getByText('Start time cannot be in the past')).toBeVisible();
  });

  test('a slot that ends before it starts is rejected', async ({ page, request }) => {
    const { instructor } = await setupPair(request, 'order');

    await loginViaUi(page, instructor.email, instructor.password, '/instructor');
    await page.locator('#desktop-slot-date').fill(dateKey(3));
    await page.locator('#desktop-slot-start').fill('11:00');
    await page.locator('#desktop-slot-end').fill('10:00');
    await page.getByRole('button', { name: 'Add slot' }).click();

    await expect(page.getByText('End time must be after start time')).toBeVisible();
  });

  test('a slot that overlaps an existing slot is rejected', async ({ page, request }) => {
    const { instructor } = await setupPair(request, 'overlap');
    const day = dateKey(3);
    const session = await login(request, instructor.email, instructor.password);
    await addSlot(request, session.token, isoAt(day, '10:00'), isoAt(day, '11:00'));

    await loginViaUi(page, instructor.email, instructor.password, '/instructor');
    await page.locator('#desktop-slot-date').fill(day);
    await page.locator('#desktop-slot-start').fill('10:30');
    await page.locator('#desktop-slot-end').fill('11:30');
    await page.getByRole('button', { name: 'Add slot' }).click();

    await expect(page.getByRole('alert')).toBeVisible();
    const slots = await parse(await listSlots(request, session.token));
    expect(slots).toHaveLength(1);
  });
});

test.describe('Appointment booking', () => {
  test('student books a slot of the assigned instructor', async ({ page, request }) => {
    const { instructor, student } = await setupPair(request, 'book');
    const day = dateKey(3);
    const instructorSession = await login(request, instructor.email, instructor.password);
    await addSlot(request, instructorSession.token, isoAt(day, '10:00'), isoAt(day, '11:00'));

    await loginViaUi(page, student.email, student.password, '/student');
    await page.getByRole('button', { name: /Select slot .*10:00 to 11:00/ }).click();
    await page.getByRole('button', { name: 'Book appointment', exact: true }).click();

    await expect(page.getByRole('status')).toContainText('Appointment booked for');
    // The booked slot leaves the student's list of open slots ...
    await expect(page.getByRole('button', { name: /Select slot/ })).toHaveCount(0);
    // ... and the instructor's slot is now BOOKED.
    const slots = await parse(await listSlots(request, instructorSession.token));
    expect(slots[0].status).toBe('BOOKED');
  });

  test('booking a slot that another student took first is refused (409)', async ({ page, request }) => {
    // One instructor, two students; the slot is open for both.
    const token = await adminToken(request);
    const instructor = newUser('INSTRUCTOR', 'conflict-instructor');
    const studentA = newUser('STUDENT', 'conflict-a');
    const studentB = newUser('STUDENT', 'conflict-b');
    const createdInstructor = await createUser(request, token, instructor);
    const createdA = await createUser(request, token, studentA);
    const createdB = await createUser(request, token, studentB);
    await assignStudent(request, token, createdA.id, createdInstructor.id);
    await assignStudent(request, token, createdB.id, createdInstructor.id);

    const day = dateKey(3);
    const instructorSession = await login(request, instructor.email, instructor.password);
    const slot = await addSlot(request, instructorSession.token, isoAt(day, '14:00'), isoAt(day, '15:00'));

    // Student B opens the page and selects the slot ...
    await loginViaUi(page, studentB.email, studentB.password, '/student');
    await page.getByRole('button', { name: /Select slot .*14:00 to 15:00/ }).click();

    // ... but student A books it first (through the API).
    const sessionA = await login(request, studentA.email, studentA.password);
    const first = await bookSlot(request, sessionA.token, slot.id);
    expect(first.status()).toBe(201);

    // Now student B presses "Book appointment" and gets the conflict message.
    await page.getByRole('button', { name: 'Book appointment', exact: true }).click();
    await expect(page.getByRole('alert')).toContainText('This slot has just been taken by another student');
    await expect(page.getByRole('button', { name: /Select slot/ })).toHaveCount(0);
  });

  test('the API answers 409 SLOT_UNAVAILABLE when a booked slot is booked again', async ({ request }) => {
    const { instructor, student } = await setupPair(request, 'api409');
    const day = dateKey(3);
    const instructorSession = await login(request, instructor.email, instructor.password);
    const slot = await addSlot(request, instructorSession.token, isoAt(day, '16:00'), isoAt(day, '17:00'));
    const studentSession = await login(request, student.email, student.password);

    const first = await bookSlot(request, studentSession.token, slot.id);
    expect(first.status()).toBe(201);

    const second = await bookSlot(request, studentSession.token, slot.id);
    expect(second.status()).toBe(409);
    expect((await parse(second)).code).toBe('SLOT_UNAVAILABLE');
  });
});
