import { expect, test } from "@playwright/test";

test("foundation page is readable without any external service", async ({
  page,
}) => {
  const response = await page.goto("/");
  expect(response?.ok()).toBe(true);
  await expect(
    page.getByRole("heading", { name: "ERP Platform" }),
  ).toBeVisible();
  await expect(page.getByText("개발 환경을 준비하고 있어요.")).toBeVisible();
  await expect(page.locator("html")).toHaveAttribute("lang", "ko");
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= window.innerWidth,
    ),
  ).toBe(true);
});
