import { expect, test } from "@playwright/test";

test("desktop shell collapses, groups expand and routes stay active", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto("/shell-preview");
  const nav = page.getByRole("navigation", { name: "주 메뉴" });
  await expect(
    page.getByRole("heading", { name: "화면 구성 미리보기" }),
  ).toBeVisible();
  await expect(nav.getByRole("link", { name: "홈" })).toHaveAttribute(
    "aria-current",
    "page",
  );
  const group = nav.getByRole("button", { name: "디자인", exact: true });
  await group.click();
  await expect(group).toHaveAttribute("aria-expanded", "false");
  await expect(
    nav.getByRole("link", { name: "디자인 규격" }),
  ).not.toBeVisible();
  await group.click();
  await nav.getByRole("link", { name: "디자인 규격" }).click();
  await expect(page).toHaveURL(/shell-preview\/tokens$/);
  await expect(nav.getByRole("link", { name: "디자인 규격" })).toHaveAttribute(
    "aria-current",
    "page",
  );
  await page.getByRole("button", { name: "사이드바 접기" }).click();
  await expect(page.locator(".erp-shell-sidebar")).toHaveCSS("width", "56px");
  await nav.getByRole("link", { name: "기본 컴포넌트" }).click();
  await expect(
    page.getByRole("heading", { name: "디자인 시스템" }),
  ).toBeVisible();
  await expect(page.getByRole("main")).toHaveCount(1);
  await expect(page.locator(".erp-shell-sidebar")).toHaveCSS("width", "56px");
  await page.getByRole("button", { name: "사이드바 펼치기" }).click();
  await expect(page.locator(".erp-shell-sidebar")).toHaveCSS("width", "200px");
});

test("mobile menu supports keyboard dismissal, navigation and narrow screens", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/shell-preview");
  const trigger = page.getByRole("button", { name: "메뉴 열기" });
  await trigger.click();
  const drawer = page.getByRole("dialog", { name: "메뉴" });
  await expect(drawer).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(drawer).not.toBeVisible();
  await expect(trigger).toBeFocused();
  await trigger.click();
  await drawer.getByRole("link", { name: "기본 컴포넌트" }).click();
  await expect(page).toHaveURL(/shell-preview\/components$/);
  await expect(drawer).not.toBeVisible();
  await expect(
    page.getByRole("heading", { name: "디자인 시스템" }),
  ).toBeVisible();
  for (const width of [320, 390, 768, 1280, 1440]) {
    await page.setViewportSize({ width, height: 800 });
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= window.innerWidth,
      ),
    ).toBe(true);
  }
});

test("preview has real destinations and rejects unknown paths", async ({
  page,
}) => {
  await page.goto("/shell-preview/not-a-page");
  await expect(page.getByText("404", { exact: true })).toBeVisible();
});
