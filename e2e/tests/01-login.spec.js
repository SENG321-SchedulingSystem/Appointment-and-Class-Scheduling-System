// Flow 1: login (US-01 / FR-01). Checks the sign-in screen for every role,
// a wrong password, empty fields and access to a protected page without login.

const { test, expect } = require('@playwright/test');
const { adminToken, createUser, ADMIN } = require('../helpers/api');
const { newUser } = require('../helpers/data');
const { loginViaUi } = require('../helpers/ui');

const instructor = newUser('INSTRUCTOR');
const student = newUser('STUDENT');

test.beforeAll(async ({ request }) => {
  const token = await adminToken(request);
  await createUser(request, token, instructor);
  await createUser(request, token, student);
});

test.describe('Login', () => {
  test('admin signs in and lands on the Users page', async ({ page }) => {
    await loginViaUi(page, ADMIN.email, ADMIN.password, '/admin/users');
    await expect(page.getByRole('heading', { name: 'Create user' })).toBeVisible();
  });

  test('instructor signs in and lands on the availability page', async ({ page }) => {
    await loginViaUi(page, instructor.email, instructor.password, '/instructor');
    await expect(page.getByRole('heading', { name: 'My availability' })).toBeVisible();
  });

  test('student signs in and lands on the booking page', async ({ page }) => {
    await loginViaUi(page, student.email, student.password, '/student');
    await expect(page.getByRole('heading', { name: 'Book appointment' })).toBeVisible();
  });

  test('a wrong password shows an error and keeps the user on the login page', async ({ page }) => {
    await page.goto('/login');
    await page.getByLabel('Email').fill(student.email);
    await page.getByLabel('Password').fill('WrongPassword1');
    await page.getByRole('button', { name: 'Sign in' }).click();
    await expect(page.getByRole('alert')).toContainText('Invalid email or password');
    await expect(page).toHaveURL(/\/login/);
  });

  test('empty fields show validation messages', async ({ page }) => {
    await page.goto('/login');
    await page.getByRole('button', { name: 'Sign in' }).click();
    await expect(page.getByText('Email is required')).toBeVisible();
    await expect(page.getByText('Password is required')).toBeVisible();
  });

  test('a protected page redirects to login when nobody is signed in', async ({ page }) => {
    await page.goto('/student');
    await expect(page).toHaveURL(/\/login/);
  });

  test('a student cannot open the admin area', async ({ page }) => {
    await loginViaUi(page, student.email, student.password, '/student');
    await page.goto('/admin/users');
    await expect(page).toHaveURL(/\/student/);
  });
});
