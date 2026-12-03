export type TableValue = string | number | boolean | null | undefined;

export type TableColumn<T> = {
  id: string;
  label: string;
  value: (row: T) => TableValue;
  searchable?: boolean;
  sortable?: boolean;
  hideable?: boolean;
  align?: "start" | "end";
  nowrap?: boolean;
};

export type TableFilter = {
  columnId: string;
  label: string;
  options: readonly { value: string; label: string }[];
};

// Transport-neutral query shape for a future server-side adapter.
// The current implementation processes only the supplied local rows.
export type TableQuery = {
  search: string;
  filters: Readonly<Record<string, string>>;
  sort?: { columnId: string; direction: "asc" | "desc" };
  page: number;
  pageSize: number;
};

export const normalizeTableText = (value: TableValue) =>
  String(value ?? "")
    .normalize("NFKC")
    .trim()
    .toLocaleLowerCase("ko-KR");

export function queryTable<T>(
  rows: readonly T[],
  columns: readonly TableColumn<T>[],
  query: TableQuery,
) {
  const search = normalizeTableText(query.search);
  const searchable = columns.filter((column) => column.searchable);
  const filtered = rows.filter((row) => {
    if (
      search &&
      !searchable.some((column) =>
        normalizeTableText(column.value(row)).includes(search),
      )
    )
      return false;
    return columns.every((column) => {
      const filter = query.filters[column.id];
      return (
        filter === undefined ||
        filter === "" ||
        String(column.value(row) ?? "") === filter
      );
    });
  });
  const sort = query.sort;
  const column = columns.find(
    (item) => item.id === sort?.columnId && item.sortable,
  );
  if (sort && column) {
    filtered.sort((a, b) => {
      const x = column.value(a);
      const y = column.value(b);
      if (x == null) return y == null ? 0 : 1;
      if (y == null) return -1;
      const comparison =
        typeof x === "number" && typeof y === "number"
          ? x - y
          : String(x).localeCompare(String(y), "ko-KR", { numeric: true });
      return sort.direction === "asc" ? comparison : -comparison;
    });
  }
  const pageSize = Number.isFinite(query.pageSize)
    ? Math.max(1, Math.floor(query.pageSize))
    : 10;
  const pageCount = Math.max(1, Math.ceil(filtered.length / pageSize));
  const page = Math.min(
    pageCount - 1,
    Math.max(0, Number.isFinite(query.page) ? Math.floor(query.page) : 0),
  );
  return {
    rows: filtered.slice(page * pageSize, (page + 1) * pageSize),
    total: filtered.length,
    page,
    pageCount,
  };
}
