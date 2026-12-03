import { expect, test } from "@playwright/test";

test("permission display never renders supplied records or actions", async ({
  page,
}) => {
  for (const path of ["/shell-preview/table", "/shell-preview/views"]) {
    await page.goto(path);
    await page.getByLabel("검수 상태").selectOption("denied");
    await expect(
      page.getByText("이 정보를 볼 수 있는 권한이 없어요."),
    ).toBeVisible();
    await expect(page.getByRole("table")).toHaveCount(0);
    await expect(page.getByRole("searchbox")).toHaveCount(0);
    await expect(page.getByRole("group", { name: "보기 방식" })).toHaveCount(0);
    await expect(page.getByText("모노 스튜디오", { exact: true })).toHaveCount(
      0,
    );
  }
});

test("editing a filtered record restores focus even when the record leaves the list", async ({
  page,
}) => {
  await page.goto("/shell-preview/views");
  await page.getByRole("searchbox", { name: "고객 검색" }).fill("모노");
  const trigger = page
    .getByRole("table", { name: "고객 목록" })
    .getByRole("button", { name: "모노 스튜디오" });
  await trigger.click();
  const panel = page.getByRole("dialog", { name: "고객 정보" });
  await panel.getByRole("button", { name: "수정하기" }).click();
  const name = panel.getByRole("textbox", { name: "고객사 이름" });
  await expect(name).toBeFocused();
  await expect(panel.getByText("* 필수 항목", { exact: true })).toBeVisible();
  await name.fill("새 고객 이름");
  await panel.getByRole("button", { name: "저장하기" }).click();
  await panel.getByRole("button", { name: "상세 패널 닫기" }).click();
  await expect(page.getByText("검색 결과가 없어요")).toBeVisible();
  await expect(
    page.getByRole("heading", { name: "공통 데이터 뷰" }),
  ).toBeFocused();
});

test("keyboard skip link, single count and 200 percent text resizing", async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await page.goto("/shell-preview/views");
  await page.keyboard.press("Tab");
  await expect(page.getByRole("link", { name: "본문으로 이동" })).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page.getByRole("main")).toBeFocused();
  await expect(page.locator(".erp-view-count")).toHaveCount(0);
  await page.evaluate(() => {
    document.documentElement.style.fontSize = "200%";
  });
  for (const mode of ["테이블", "칸반", "캘린더", "카드"]) {
    await page
      .getByRole("group", { name: "보기 방식" })
      .getByRole("button", { name: mode, exact: true })
      .click();
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= window.innerWidth,
      ),
    ).toBe(true);
  }
});

test("capture actual UI review screenshots", async ({ page }, info) => {
  const mobile = info.project.name === "mobile";
  await page.setViewportSize({
    width: mobile ? 390 : 1440,
    height: mobile ? 844 : 900,
  });
  await page.emulateMedia({ reducedMotion: "reduce" });
  const capture = async (name: string) => {
    await page.evaluate(() => document.fonts.ready);
    await page.screenshot({
      path: info.outputPath("ux-" + name + ".png"),
      animations: "disabled",
      fullPage: name !== "form",
    });
  };
  await page.goto("/shell-preview/components");
  await expect(
    page.getByRole("heading", { name: "디자인 시스템" }),
  ).toBeVisible();
  await capture("components");
  await page.goto("/shell-preview/views");
  const modes = page.getByRole("group", { name: "보기 방식" });
  for (const [name, label] of [
    ["table", "테이블"],
    ["kanban", "칸반"],
    ["calendar", "캘린더"],
    ["card", "카드"],
  ]) {
    await modes.getByRole("button", { name: label, exact: true }).click();
    await capture(name);
  }
  await modes.getByRole("button", { name: "테이블", exact: true }).click();
  await page
    .getByRole("table", { name: "고객 목록" })
    .getByRole("button", { name: "모노 스튜디오" })
    .click();
  await page
    .getByRole("dialog", { name: "고객 정보" })
    .getByRole("button", { name: "수정하기" })
    .click();
  await capture("form");
});

test("selected view remains visibly distinct after click and table dates do not wrap", async ({
  page,
}) => {
  await page.goto("/shell-preview/views");
  const modes = page.getByRole("group", { name: "보기 방식" });
  for (const mode of ["칸반", "캘린더", "카드", "테이블"]) {
    const button = modes.getByRole("button", { name: mode, exact: true });
    await button.click();
    await expect(button).toHaveAttribute("aria-pressed", "true");
    await expect(button).toHaveCSS("background-color", "rgb(232, 243, 241)");
  }
  await expect(
    page.getByRole("cell", { name: "2026-12-03", exact: true }),
  ).toHaveCSS("white-space", "nowrap");
});
