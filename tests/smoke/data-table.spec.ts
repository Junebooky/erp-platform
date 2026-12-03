import { expect, test } from "@playwright/test";

test("table search, filter, sort and pagination operate on supplied records", async ({
  page,
}) => {
  await page.goto("/shell-preview/table");
  const table = page.getByRole("table", { name: "고객 목록" });
  await expect(table.getByRole("row")).toHaveCount(6);
  await page.getByRole("button", { name: "다음", exact: true }).click();
  await expect(table.getByRole("row")).toHaveCount(4);
  await page.getByRole("searchbox", { name: "고객 검색" }).fill("김 매니저");
  await expect(table.getByRole("row")).toHaveCount(3);
  await page.getByLabel("상태", { exact: true }).selectOption("완료");
  await expect(page.getByText("검색 결과가 없어요")).toBeVisible();
  await page.getByRole("button", { name: "검색 조건 초기화" }).click();
  await table.getByRole("button", { name: "등록일" }).click();
  await expect(
    table.getByRole("columnheader", { name: "등록일" }),
  ).toHaveAttribute("aria-sort", "ascending");
  await expect(table.getByRole("row").nth(1)).toContainText("블루랩");
  await table.getByRole("button", { name: "등록일" }).click();
  await expect(table.getByRole("row").nth(1)).toContainText("모노 스튜디오");
});

test("column visibility and page-scoped selection work without hidden bulk actions", async ({
  page,
}) => {
  await page.goto("/shell-preview/table");
  const table = page.getByRole("table", { name: "고객 목록" });
  await page.getByText("표시할 컬럼", { exact: true }).click();
  await page.getByRole("checkbox", { name: "담당자", exact: true }).uncheck();
  await expect(table.getByRole("columnheader", { name: "담당자" })).toHaveCount(
    0,
  );
  await page.getByRole("checkbox", { name: "담당자", exact: true }).check();
  await page.getByText("표시할 컬럼", { exact: true }).click();
  await table.getByRole("checkbox", { name: "모노 스튜디오 선택" }).check();
  await expect(
    table.getByRole("checkbox", { name: "현재 페이지 전체 선택" }),
  ).toHaveJSProperty("indeterminate", true);
  await table.getByRole("checkbox", { name: "현재 페이지 전체 선택" }).check();
  await expect(page.getByText("5개 선택", { exact: true })).toBeVisible();
  await page.getByRole("button", { name: "다음", exact: true }).click();
  await expect(page.getByRole("button", { name: "선택 해제" })).toHaveCount(0);
});

test("empty, loading, retry and narrow-screen states remain usable", async ({
  page,
}) => {
  await page.goto("/shell-preview/table");
  const state = page.getByLabel("검수 상태");
  await state.selectOption("empty");
  await expect(page.getByText("아직 등록된 고객이 없어요")).toBeVisible();
  await state.selectOption("loading");
  await expect(page.getByText("정보를 불러오고 있어요.")).toBeVisible();
  await state.selectOption("error");
  const region = page.getByRole("region", { name: /^고객 목록$/ });
  await expect(region.getByRole("alert")).toContainText(
    "정보를 불러오지 못했어요",
  );
  await page.getByRole("button", { name: "다시 시도하기" }).click();
  await expect(page.getByRole("table", { name: "고객 목록" })).toBeVisible();
  for (const width of [320, 390, 768, 1280, 1440]) {
    await page.setViewportSize({ width, height: 800 });
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= window.innerWidth,
      ),
    ).toBe(true);
  }
});
