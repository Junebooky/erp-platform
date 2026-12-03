import { expect, test } from "@playwright/test";

test("all four views share filtered records and the same detail edit", async ({
  page,
}) => {
  await page.goto("/shell-preview/views");
  const modes = page.getByRole("group", { name: "보기 방식" });
  const search = page.getByRole("searchbox", { name: "고객 검색" });
  await search.fill("모노");
  await expect(
    page.getByRole("table", { name: "고객 목록" }).getByRole("row"),
  ).toHaveCount(2);
  await modes.getByRole("button", { name: "칸반" }).click();
  const board = page.getByRole("region", { name: "칸반 보드" });
  await expect(
    board
      .getByRole("region", { name: "진행 중", exact: true })
      .getByRole("button", { name: "모노 스튜디오" }),
  ).toBeVisible();
  await board.getByRole("button", { name: "모노 스튜디오" }).click();
  const panel = page.getByRole("dialog", { name: "고객 정보" });
  await panel.getByRole("button", { name: "수정하기" }).click();
  await panel
    .getByRole("combobox", { name: "상태", exact: true })
    .selectOption("완료");
  await panel.getByRole("button", { name: "저장하기" }).click();
  await panel.getByRole("button", { name: "상세 패널 닫기" }).click();
  await expect(
    board
      .getByRole("region", { name: "완료", exact: true })
      .getByRole("button", { name: "모노 스튜디오" }),
  ).toBeVisible();
  await modes.getByRole("button", { name: "캘린더" }).click();
  await expect(
    page
      .getByRole("region", { name: "월간 캘린더" })
      .getByRole("button", { name: "모노 스튜디오" }),
  ).toBeVisible();
  await modes.getByRole("button", { name: "카드", exact: true }).click();
  const cards = page.getByRole("region", { name: "카드 목록" });
  await expect(
    cards.getByRole("button", { name: "모노 스튜디오" }),
  ).toBeVisible();
  await expect(cards.getByText("완료", { exact: true })).toBeVisible();
  await modes.getByRole("button", { name: "테이블" }).click();
  await expect(search).toHaveValue("모노");
  await expect(
    page.getByRole("table", { name: "고객 목록" }).getByRole("row").nth(1),
  ).toContainText("완료");
});

test("calendar month navigation preserves dates and offers a mobile agenda", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto("/shell-preview/views");
  await page.getByRole("button", { name: "캘린더", exact: true }).click();
  const calendar = page.getByRole("region", { name: "월간 캘린더" });
  await expect(
    calendar.getByRole("heading", { name: "2026년 12월" }),
  ).toBeVisible();
  await expect(
    calendar.getByRole("button", { name: "모노 스튜디오" }),
  ).toBeVisible();
  await calendar.getByRole("button", { name: "이전 달" }).click();
  await expect(
    calendar.getByRole("heading", { name: "2026년 11월" }),
  ).toBeVisible();
  await expect(calendar.getByRole("button", { name: "블루랩" })).toBeVisible();
  await page.setViewportSize({ width: 320, height: 800 });
  await expect(calendar.getByRole("button", { name: "블루랩" })).toBeVisible();
  await calendar.getByRole("button", { name: "다음 달" }).click();
  await calendar.getByRole("button", { name: "다음 달" }).click();
  await expect(
    calendar.getByRole("heading", { name: "2027년 1월" }),
  ).toBeVisible();
  await expect(
    calendar.getByText("이번 달에 표시할 일정이 없어요"),
  ).toBeVisible();
});

test("all view layouts remain narrow-screen safe with empty and error states", async ({
  page,
}) => {
  await page.goto("/shell-preview/views");
  const modes = page.getByRole("group", { name: "보기 방식" });
  for (const mode of ["테이블", "칸반", "캘린더", "카드"]) {
    await modes.getByRole("button", { name: mode, exact: true }).click();
    for (const width of [320, 390, 768, 1280, 1440]) {
      await page.setViewportSize({ width, height: 800 });
      expect(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= window.innerWidth,
        ),
      ).toBe(true);
    }
  }
  await page.getByRole("searchbox", { name: "고객 검색" }).fill("없는 고객");
  await expect(page.getByText("검색 결과가 없어요")).toBeVisible();
  await page.getByRole("button", { name: "검색 조건 초기화" }).click();
  await page.getByLabel("검수 상태").selectOption("error");
  await expect(
    page.getByRole("region", { name: "고객 목록 보기" }).getByRole("alert"),
  ).toContainText("정보를 불러오지 못했어요");
  await page.getByRole("button", { name: "다시 시도하기" }).click();
  await expect(page.getByRole("table", { name: "고객 목록" })).toBeVisible();
});
