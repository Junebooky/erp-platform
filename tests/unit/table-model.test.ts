import { expect, it } from "vitest";
import { queryTable } from "../../packages/ui-components/src/table-model";
import type {
  TableColumn,
  TableQuery,
} from "../../packages/ui-components/src/table-model";

const rows = [
  { name: "Alpha", amount: 100, status: "완료" },
  { name: "alpha 2", amount: 2, status: "진행 중" },
  { name: "Beta", amount: null, status: "완료" },
];
const columns: TableColumn<(typeof rows)[number]>[] = [
  { id: "name", label: "이름", value: (row) => row.name, searchable: true },
  { id: "amount", label: "금액", value: (row) => row.amount, sortable: true },
  { id: "status", label: "상태", value: (row) => row.status },
];
const query: TableQuery = { search: "", filters: {}, page: 0, pageSize: 10 };

it("combines normalized search and explicit column filters", () => {
  expect(
    queryTable(rows, columns, {
      ...query,
      search: " ＡＬＰＨＡ ",
      filters: { status: "완료" },
    }).rows,
  ).toEqual([rows[0]]);
  expect(queryTable(rows, columns, { ...query, search: "완료" }).total).toBe(0);
});
it("sorts numeric values without mutating input and keeps missing values last", () => {
  expect(
    queryTable(rows, columns, {
      ...query,
      sort: { columnId: "amount", direction: "asc" },
    }).rows,
  ).toEqual([rows[1], rows[0], rows[2]]);
  expect(
    queryTable(rows, columns, {
      ...query,
      sort: { columnId: "amount", direction: "desc" },
    }).rows,
  ).toEqual(rows);
  expect(rows[0].amount).toBe(100);
});
it("clamps page boundaries and handles empty data", () => {
  const result = queryTable(rows, columns, { ...query, page: 99, pageSize: 2 });
  expect(result).toMatchObject({
    page: 1,
    pageCount: 2,
    total: 3,
    rows: [rows[2]],
  });
  expect(
    queryTable([], columns, { ...query, page: -4, pageSize: 0 }),
  ).toMatchObject({ page: 0, total: 0, pageCount: 1, rows: [] });
});
