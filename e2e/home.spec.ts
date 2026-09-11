import { test, expect } from "@playwright/test";

test("login page loads successfully", async ({ page }) => {
  // The app redirects / to /login, so go directly to /login
  await page.goto("/login");
  // Wait for the page to be fully loaded
  await page.waitForLoadState("networkidle");
  // Check the page title
  await expect(page).toHaveTitle(/AetherMed/);
});

test("login page has email and password fields", async ({ page }) => {
  await page.goto("/login");
  await page.waitForLoadState("networkidle");
  // Verify the login form exists
  await expect(page.locator("input[type='email'], input[name*='email'], input[placeholder*='email' i]").first()).toBeVisible({ timeout: 10000 });
  await expect(page.locator("input[type='password']").first()).toBeVisible({ timeout: 10000 });
});
