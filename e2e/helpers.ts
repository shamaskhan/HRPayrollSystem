import { expect, type Page } from '@playwright/test';

export async function login(page: Page, email: string, password: string) {
  await page.goto('/login');
  await page.locator('input[type="email"]').fill(email);
  await page.locator('input[type="password"]').fill(password);
  await page.getByRole('button', { name: /Sign In/ }).click();
  await expect(page).toHaveURL(/\/employees$/);
}

export function fieldByLabel(container: import('@playwright/test').Locator, label: string) {
  return container.locator('.form-group', { hasText: label }).locator('input, select');
}
