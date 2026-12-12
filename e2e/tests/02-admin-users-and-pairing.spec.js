// Flow 2: the admin creates users (US-01) and pairs a student with an
// instructor (US-02). The pairing is then checked through the student's screen.

const { test, expect } = require('@playwright/test');
const { ADMIN, adminToken, createUser, login, listSlots } = require('../helpers/api');
const { newUser } = require('../helpers/data');
const { loginViaUi } = require('../helpers/ui');

test.describe('Admin: users and pairing', () => {
  test('admin creates a student through the form', async ({ page }) => {
    const student = newUser('STUDENT', 'created');
    await loginViaUi(page, ADMIN.email, ADMIN.password, '/admin/users');

    await page.getByLabel('Full name').fill(student.name);
    await page.getByLabel('Email').fill(student.email);
    await page.getByLabel('Password').fill(student.password);
    await page.getByLabel('Role').selectOption('STUDENT');
    await page.getByRole('button', { name: 'Create user' }).click();

    await expect(page.getByRole('status')).toContainText(`User created: ${student.name} (STUDENT)`);
  });

  test('admin creates an instructor through the form', async ({ page }) => {
    const instructor = newUser('INSTRUCTOR', 'created');
    await loginViaUi(page, ADMIN.email, ADMIN.password, '/admin/users');

    await page.getByLabel('Full name').fill(instructor.name);
    await page.getByLabel('Email').fill(instructor.email);
    await page.getByLabel('Password').fill(instructor.password);
    await page.getByLabel('Role').selectOption('INSTRUCTOR');
    await page.getByRole('button', { name: 'Create user' }).click();

    await expect(page.getByRole('status')).toContainText(`User created: ${instructor.name} (INSTRUCTOR)`);
  });

  test('creating a user with an existing email is rejected (409)', async ({ page, request }) => {
    const existing = newUser('STUDENT', 'duplicate');
    await createUser(request, await adminToken(request), existing);

    await loginViaUi(page, ADMIN.email, ADMIN.password, '/admin/users');
    await page.getByLabel('Full name').fill('Duplicate Person');
    await page.getByLabel('Email').fill(existing.email);
    await page.getByLabel('Password').fill('E2ePassw0rd!');
    await page.getByRole('button', { name: 'Create user' }).click();

    await expect(page.getByText('This email is already in use')).toBeVisible();
  });

  test('a short password is rejected before sending the form', async ({ page }) => {
    await loginViaUi(page, ADMIN.email, ADMIN.password, '/admin/users');
    await page.getByLabel('Full name').fill('Short Password');
    await page.getByLabel('Email').fill('short.password@example.com');
    await page.getByLabel('Password').fill('short');
    await page.getByRole('button', { name: 'Create user' }).click();

    await expect(page.getByText('Password must be at least 8 characters')).toBeVisible();
  });

  test('a student without an instructor sees the "not assigned" message', async ({ page, request }) => {
    const student = newUser('STUDENT', 'unpaired');
    await createUser(request, await adminToken(request), student);

    await loginViaUi(page, student.email, student.password, '/student');
    await expect(page.getByRole('status')).toContainText(/not been assigned to an instructor/i);  });

  test('admin pairs a student with an instructor and the student can then see the calendar', async ({
    page,
    request,
  }) => {
    const token = await adminToken(request);
    const instructor = newUser('INSTRUCTOR', 'pair');
    const student = newUser('STUDENT', 'pair');
    await createUser(request, token, instructor);
    await createUser(request, token, student);

    // Before the pairing the API refuses the student's slot list (403).
    const studentSession = await login(request, student.email, student.password);
    const before = await listSlots(request, studentSession.token);
    expect(before.status()).toBe(403);

    await loginViaUi(page, ADMIN.email, ADMIN.password, '/admin/users');
    await page.getByRole('link', { name: 'Pairings' }).click();
    await expect(page).toHaveURL(/\/admin\/pairings/);

    await page.getByLabel('Student', { exact: true }).selectOption({ label: `${student.name} (${student.email})` });
    await page.getByLabel('Instructor', { exact: true }).selectOption({ label: `${instructor.name} (${instructor.email})` });
    await page.getByRole('button', { name: 'Assign' }).click();

    await expect(page.getByRole('status')).toContainText(`${student.name} is now assigned to ${instructor.name}`);

    // After the pairing the same request succeeds.
    const after = await listSlots(request, studentSession.token);
    expect(after.status()).toBe(200);
  });
});
