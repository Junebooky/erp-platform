import { expect, it } from "vitest";
import {
  availableViews,
  calendarViewRows,
  groupViewRows,
  monthCells,
  parseViewDate,
  shiftViewMonth,
} from "../../packages/ui-components/src/view-model";

it("only exposes configured and supported views once", () => {
  expect(
    availableViews(
      ["table", "kanban", "calendar", "card", "table"],
      false,
      true,
    ),
  ).toEqual(["table", "calendar", "card"]);
  expect(availableViews(["card"], true, true)).toEqual(["card"]);
});
it("keeps unknown statuses in a separate group without mutating rows", () => {
  const rows = [
    { id: 1, status: "open" },
    { id: 2, status: "unknown" },
  ];
  const result = groupViewRows(
    rows,
    [
      { id: "open", label: "진행" },
      { id: "done", label: "완료" },
    ],
    (row) => row.status,
  );
  expect(result.groups.map((group) => group.rows)).toEqual([[rows[0]], []]);
  expect(result.other).toEqual([rows[1]]);
});
it("handles leap years, week alignment and year boundaries with civil dates", () => {
  expect(parseViewDate("2024-02-29")).toBe("2024-02-29");
  expect(parseViewDate("2025-02-29")).toBeNull();
  expect(parseViewDate("2026-12-03T23:00:00Z")).toBeNull();
  expect(monthCells("2026-12").slice(0, 3)).toEqual([null, null, "2026-12-01"]);
  expect(monthCells("2024-02").filter(Boolean)).toHaveLength(29);
  expect(shiftViewMonth("2026-12", 1)).toBe("2027-01");
  expect(shiftViewMonth("2026-01", -1)).toBe("2025-12");
});
it("accounts for every row including invalid and out-of-month dates", () => {
  const rows = ["2026-12-01", "2026-12-01", "2026-11-30", "2026-02-30", ""];
  const result = calendarViewRows(rows, "2026-12", (row) => row);
  expect(result.days.get("2026-12-01")).toHaveLength(2);
  expect(result.outside).toBe(1);
  expect(result.undated).toEqual(["2026-02-30", ""]);
});
