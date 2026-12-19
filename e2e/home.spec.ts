import { test, expect } from "@playwright/test";

test("root redirects to /login with clean title and no JS errors", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", (err) => errors.push(err.message));

  await page.goto("/");
  await page.waitForURL("**/login");
  await expect(page).toHaveTitle(/AetherMed/);
  expect(errors).toEqual([]);
});

test("login page has email and password fields", async ({ page }) => {
  await page.goto("/login");
  await page.waitForLoadState("networkidle");
  await expect(page.locator("input[type='email'], input[name*='email'], input[placeholder*='email' i]").first()).toBeVisible({ timeout: 10000 });
  await expect(page.locator("input[type='password']").first()).toBeVisible({ timeout: 10000 });
});

test("login page toggles to registration form cleanly", async ({ page }) => {
  await page.goto("/login");
  await page.waitForLoadState("networkidle");
  const registerBtn = page.getByRole("button", { name: /register|create account|sign up/i }).first();
  if (await registerBtn.isVisible().catch(() => false)) {
    await registerBtn.click();
    await expect(page.locator("input[type='email'], input[name*='email']").first()).toBeVisible();
    await expect(page.locator("input[type='password']").first()).toBeVisible();
  }
});

test("login page fits mobile viewport without horizontal overflow", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/login");
  await page.waitForLoadState("networkidle");
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 1);
  expect(overflow).toBe(false);
});
