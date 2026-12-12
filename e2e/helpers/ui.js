// Shared steps for the browser tests.

const { expect } = require('@playwright/test');

async function loginViaUi(page, email, password, expectedPath) {
  await page.goto('/login');
  await page.getByLabel('Email').fill(email);
  await page.getByLabel('Password').fill(password);
  await page.getByRole('button', { name: 'Sign in' }).click();
  await expect(page).toHaveURL(new RegExp(`${expectedPath}`));
}

module.exports = { loginViaUi };
