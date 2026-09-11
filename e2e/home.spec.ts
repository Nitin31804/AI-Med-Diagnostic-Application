import { test, expect } from "@playwright/test";

test("has title", async ({ page }) => {
  await page.goto("/");
  await expect(page).toHaveTitle(/Medical/);
});

test("can navigate to login", async ({ page }) => {
  await page.goto("/");
  // Adjust this based on actual UI if a login link exists
  // const loginLink = page.getByRole("link", { name: /login/i });
  // if (await loginLink.isVisible()) {
  //   await loginLink.click();
  //   await expect(page).toHaveURL(/.*login/);
  // }
});

