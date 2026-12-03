import { expect, test } from "@playwright/test";

test("opens a 400px panel, edits locally and preserves list query and page", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto("/shell-preview/table");
  const table = page.getByRole("table", { name: "고객 목록" });
  await table.getByRole("button", { name: "등록일" }).click();
  await page.getByRole("button", { name: "다음", exact: true }).click();
  const trigger = table.getByRole("button", {
    name: "모노 스튜디오",
    exact: true,
  });
  await trigger.click();
  const panel = page.getByRole("dialog", { name: "고객 정보" });
  await expect(panel).toHaveCSS("width", "400px");
  await panel.getByRole("button", { name: "수정하기" }).click();
  const owner = panel.getByRole("textbox", { name: "담당자", exact: true });
  await owner.fill("");
  await panel.getByRole("button", { name: "저장하기" }).click();
  await expect(owner).toBeFocused();
  await expect(owner).toHaveAttribute("aria-invalid", "true");
  await owner.fill("새 담당자");
  await panel.getByRole("button", { name: "추가 정보 입력" }).click();
  await panel.getByRole("textbox", { name: "메모 (선택)" }).fill("예시 메모");
  await panel.getByRole("button", { name: "저장하기" }).click();
  await expect(panel.getByRole("status")).toContainText(
    "예시 정보를 저장했어요.",
  );
  await expect(panel.getByText("예시 메모", { exact: true })).toBeVisible();
  await panel.getByRole("button", { name: "상세 패널 닫기" }).click();
  await expect(panel).not.toBeVisible();
  await expect(trigger).toBeFocused();
  await expect(
    table.getByRole("columnheader", { name: "등록일" }),
  ).toHaveAttribute("aria-sort", "ascending");
  await expect(page.getByText("2 / 2", { exact: true })).toBeVisible();
  await expect(
    table.getByRole("row").filter({ hasText: "모노 스튜디오" }),
  ).toContainText("새 담당자");
});

test("protects dirty edits on Escape and close, retains draft until discard", async ({
  page,
}) => {
  await page.goto("/shell-preview/table");
  const trigger = page
    .getByRole("table", { name: "고객 목록" })
    .getByRole("button", { name: "모노 스튜디오", exact: true });
  await trigger.click();
  const panel = page.getByRole("dialog", { name: "고객 정보" });
  await panel.getByRole("button", { name: "수정하기" }).click();
  const owner = panel.getByRole("textbox", { name: "담당자", exact: true });
  await owner.fill("저장하지 않은 내용");
  await page.keyboard.press("Escape");
  const keep = panel.getByRole("button", { name: "계속 수정하기" });
  await expect(keep).toBeFocused();
  await keep.click();
  await expect(owner).toHaveValue("저장하지 않은 내용");
  await panel.getByRole("button", { name: "상세 패널 닫기" }).click();
  await panel.getByRole("button", { name: "저장하지 않고 닫기" }).click();
  await expect(panel).not.toBeVisible();
  await trigger.click();
  await expect(panel.getByText("김 매니저", { exact: true })).toBeVisible();
  await panel.getByRole("button", { name: "수정하기" }).click();
  await panel.getByRole("button", { name: "취소", exact: true }).click();
  await expect(panel).not.toBeVisible();
});

test("mobile panel fills the screen and clean Escape returns to filtered list", async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 720 });
  await page.goto("/shell-preview/table");
  const search = page.getByRole("searchbox", { name: "고객 검색" });
  await search.fill("노스랩");
  const trigger = page
    .getByRole("table", { name: "고객 목록" })
    .getByRole("button", { name: "노스랩", exact: true });
  await trigger.click();
  const panel = page.getByRole("dialog", { name: "고객 정보" });
  await expect(panel).toHaveCSS("width", "320px");
  await expect(panel).toHaveCSS("height", "720px");
  expect(
    await panel.evaluate(
      (element) => element.scrollWidth <= element.clientWidth,
    ),
  ).toBe(true);
  await page.keyboard.press("Escape");
  await expect(panel).not.toBeVisible();
  await expect(search).toHaveValue("노스랩");
  await expect(trigger).toBeFocused();
});
