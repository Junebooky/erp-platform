import { expect, test } from "@playwright/test";

test("local authentication routes stay disabled by default", async ({ page }) => {
  const response = await page.goto("/auth/login");
  expect(response?.status()).toBe(404);
});
