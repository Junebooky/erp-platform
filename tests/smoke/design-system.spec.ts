import { expect, test } from "@playwright/test";

test("shared UI validates input and exposes real interactions", async ({
  page,
}) => {
  await page.goto("/design-system");
  await expect(
    page.getByRole("heading", { name: "디자인 시스템" }),
  ).toBeVisible();
  const form = page.getByRole("region", { name: "새 고객 등록" });
  await form.getByRole("button", { name: "고객 등록하기" }).click();
  const input = form.getByRole("textbox", { name: "고객사 이름" });
  await expect(input).toBeFocused();
  await expect(input).toHaveAttribute("aria-invalid", "true");
  await input.fill("테스트 고객");
  await form.getByLabel("담당자 (선택)").selectOption("a");
  await form.getByRole("button", { name: "추가 정보 입력" }).click();
  await form.getByRole("textbox", { name: "메모 (선택)" }).fill("예시 메모");
  await form.getByRole("button", { name: "고객 등록하기" }).click();
  await expect(form.getByRole("status")).toContainText("테스트 고객");
  await form.getByRole("button", { name: "알림 닫기" }).click();
  await expect(form.getByRole("status")).toBeEmpty();
  await page
    .getByRole("checkbox", { name: "담당자에게 알리기 (예시)" })
    .check();
  await page.getByRole("radio", { name: "전화" }).check();
  const toggle = page.getByRole("switch", { name: "업무 알림 (예시)" });
  await toggle.click();
  await expect(toggle).toHaveAttribute("aria-checked", "true");
  await page.getByRole("button", { name: "다시 시도하기" }).click();
  await expect(page.getByText("정보를 불러왔어요. (예시)")).toBeVisible();
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= window.innerWidth,
    ),
  ).toBe(true);
});

test("dialog closes by Escape and returns focus, confirmation is local only", async ({
  page,
}) => {
  await page.goto("/design-system");
  const trigger = page.getByRole("button", { name: "예시 고객 삭제" });
  await trigger.focus();
  await page.keyboard.press("Enter");
  const dialog = page.getByRole("dialog");
  await expect(dialog).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(dialog).not.toBeVisible();
  await expect(trigger).toBeFocused();
  await trigger.click();
  await dialog.getByRole("button", { name: "삭제하기" }).click();
  await expect(trigger).toBeDisabled();
  await page.getByRole("button", { name: "예시 복원하기" }).click();
  await expect(trigger).toBeEnabled();
});

test("approved tokens and local font are applied in the browser", async ({
  page,
}) => {
  await page.goto("/design-system");
  const css = await page.evaluate(() => {
    const root = getComputedStyle(document.documentElement);
    return {
      primary: root.getPropertyValue("--erp-primary").trim(),
      radius: root.getPropertyValue("--erp-radius").trim(),
      font: getComputedStyle(document.body).fontFamily,
    };
  });
  expect(css.primary).toBe("#16766b");
  expect(css.radius).toBe("10px");
  expect(css.font).toContain("Pretendard");
  expect(
    await page.evaluate(async () => {
      await document.fonts.ready;
      return [...document.fonts].some(
        (f) => f.family.includes("Pretendard") && f.status === "loaded",
      );
    }),
  ).toBe(true);
});

test("tooltip is linked to its trigger and dismissible by keyboard", async ({
  page,
}) => {
  await page.goto("/design-system");
  const trigger = page.getByRole("button", { name: "예시 고객 삭제" });
  await trigger.focus();
  const tooltip = page.getByRole("tooltip");
  await expect(tooltip).toBeVisible();
  const id = await tooltip.getAttribute("id");
  expect(id).toBeTruthy();
  await expect(trigger).toHaveAttribute("aria-describedby", id!);
  await page.keyboard.press("Escape");
  await expect(tooltip).not.toBeVisible();
  await expect(trigger).toBeFocused();
});

test("narrow layouts and reduced motion preserve usable controls", async ({
  page,
}) => {
  await page.goto("/design-system");
  for (const width of [320, 390, 768, 1280, 1440]) {
    await page.setViewportSize({ width, height: 800 });
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= window.innerWidth,
      ),
    ).toBe(true);
  }
  await page.setViewportSize({ width: 320, height: 800 });
  const input = page.getByRole("textbox", { name: "고객사 이름" });
  const bounds = await input.boundingBox();
  expect(bounds?.height).toBeGreaterThanOrEqual(44);
  await page.emulateMedia({ reducedMotion: "reduce" });
  expect(
    await page.evaluate(() =>
      getComputedStyle(document.querySelector(".erp-button")!).transitionDuration
        .split(",")
        .every((duration) => Number.parseFloat(duration) === 0),
    ),
  ).toBe(true);
});
