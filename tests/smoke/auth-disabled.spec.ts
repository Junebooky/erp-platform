import { expect, test } from "@playwright/test";

test("local authentication routes stay disabled by default", async ({
  page,
}) => {
  await page.goto("/auth/login");
  await expect(page.getByText("404", { exact: true })).toBeVisible();
});
