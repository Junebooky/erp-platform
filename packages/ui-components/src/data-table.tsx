"use client";

import { useEffect, useRef, useState } from "react";
import type { ReactNode } from "react";
import { Button } from "./button";
import { Checkbox, Input, Select } from "./fields";
import { EmptyState, ErrorState, PermissionState, Skeleton } from "./states";
import { queryTable } from "./table-model";
import type { TableColumn, TableFilter, TableQuery } from "./table-model";

export type DataColumn<T> = TableColumn<T> & {
  render?: (row: T) => ReactNode;
};

type TableState = "ready" | "loading" | "error" | "denied";

export type DataTableProps<T> = {
  label: string;
  rows: readonly T[];
  columns: readonly DataColumn<T>[];
  getRowId: (row: T) => string;
  getRowLabel?: (row: T) => string;
  searchLabel?: string;
  filters?: readonly TableFilter[];
  columnVisibility?: boolean;
  selectable?: boolean;
  pageSize?: number;
  state?: TableState;
  onRetry?: () => void;
  emptyTitle?: string;
  emptyAction?: ReactNode;
  onOpenRow?: (row: T) => void;
  openColumnId?: string;
};

function SelectAll({
  checked,
  partial,
  onChange,
}: {
  checked: boolean;
  partial: boolean;
  onChange: (value: boolean) => void;
}) {
  const ref = useRef<HTMLInputElement>(null);
  useEffect(() => {
    if (ref.current) ref.current.indeterminate = partial;
  }, [partial]);
  return (
    <label className="erp-table-check-target">
      <input
        ref={ref}
        type="checkbox"
        aria-label="현재 페이지 전체 선택"
        checked={checked}
        onChange={(event) => onChange(event.target.checked)}
      />
    </label>
  );
}

function readyRows<T>(state: TableState, rows: readonly T[]) {
  return state === "ready" ? rows : [];
}

// Presentation only: supply already authorized rows and columns. Hiding a
// column or filtering records never substitutes for server authorization.
export function DataTable<T>({
  label,
  rows,
  columns,
  getRowId,
  getRowLabel,
  searchLabel,
  filters = [],
  columnVisibility = false,
  selectable = false,
  pageSize,
  state = "ready",
  onRetry,
  emptyTitle = "아직 등록된 정보가 없어요",
  emptyAction,
  onOpenRow,
  openColumnId,
}: DataTableProps<T>) {
  const [query, setQuery] = useState<Omit<TableQuery, "pageSize">>({
    search: "",
    filters: {},
    page: 0,
  });
  const [hidden, setHidden] = useState<string[]>([]);
  const [selected, setSelected] = useState<string[]>([]);
  const visible = columns.filter(
    (column) => !hidden.includes(column.id) || !column.hideable,
  );
  const allowedFilters = filters.filter((filter) =>
    columns.some((column) => column.id === filter.columnId),
  );
  const canSearch = Boolean(
    searchLabel && columns.some((column) => column.searchable),
  );
  const canHide = columnVisibility && columns.some((column) => column.hideable);
  const effectiveQuery = {
    ...query,
    search: canSearch ? query.search : "",
    filters: Object.fromEntries(
      allowedFilters.map((filter) => [
        filter.columnId,
        query.filters[filter.columnId] ?? "",
      ]),
    ),
    page: pageSize ? query.page : 0,
    pageSize: pageSize ?? Math.max(1, rows.length),
  };
  const result = queryTable(readyRows(state, rows), columns, effectiveQuery);
  const pageIds = result.rows.map(getRowId);
  const selectedOnPage = pageIds.filter((rowId) => selected.includes(rowId));
  const allSelected =
    pageIds.length > 0 && selectedOnPage.length === pageIds.length;
  const filtered = Boolean(
    effectiveQuery.search.trim() ||
    Object.values(effectiveQuery.filters).some(Boolean),
  );
  const update = (next: Partial<Omit<TableQuery, "pageSize">>) => {
    setQuery((current) => ({ ...current, page: 0, ...next }));
    setSelected([]);
  };
  const reset = () => update({ search: "", filters: {} });
  const ready = state === "ready";
  const hasToolbar = canSearch || allowedFilters.length > 0 || canHide;

  return (
    <section
      className="erp-data-table"
      aria-label={label}
      aria-busy={state === "loading" || undefined}
    >
      {ready && hasToolbar && (
        <div className="erp-table-toolbar">
          {canSearch && (
            <Input
              label={searchLabel!}
              type="search"
              value={query.search}
              onChange={(event) => update({ search: event.target.value })}
              placeholder={searchLabel}
            />
          )}
          {allowedFilters.map((filter) => (
            <Select
              key={filter.columnId}
              label={filter.label}
              value={query.filters[filter.columnId] ?? ""}
              onChange={(event) =>
                update({
                  filters: {
                    ...query.filters,
                    [filter.columnId]: event.target.value,
                  },
                })
              }
              options={[{ value: "", label: "전체" }, ...filter.options]}
            />
          ))}
          {canHide && (
            <details className="erp-table-columns">
              <summary>표시할 컬럼</summary>
              <div className="erp-table-column-options">
                {columns
                  .filter((column) => column.hideable)
                  .map((column) => (
                    <Checkbox
                      key={column.id}
                      label={column.label}
                      checked={!hidden.includes(column.id)}
                      disabled={
                        visible.length === 1 && !hidden.includes(column.id)
                      }
                      onChange={(event) =>
                        setHidden((current) =>
                          event.target.checked
                            ? current.filter((value) => value !== column.id)
                            : [...current, column.id],
                        )
                      }
                    />
                  ))}
              </div>
            </details>
          )}
        </div>
      )}
      {state === "denied" ? (
        <PermissionState />
      ) : state === "loading" ? (
        <div className="erp-table-state">
          <Skeleton />
        </div>
      ) : state === "error" ? (
        <ErrorState
          title="정보를 불러오지 못했어요"
          description="잠시 후 다시 시도해 주세요."
          action={onRetry && <Button onClick={onRetry}>다시 시도하기</Button>}
        />
      ) : result.total === 0 ? (
        <EmptyState
          title={filtered ? "검색 결과가 없어요" : emptyTitle}
          description={
            filtered ? "다른 검색어나 조건으로 찾아보세요." : undefined
          }
          action={
            filtered ? (
              <Button variant="secondary" onClick={reset}>
                검색 조건 초기화
              </Button>
            ) : (
              emptyAction
            )
          }
        />
      ) : (
        <>
          {selectable && selectedOnPage.length > 0 && (
            <div className="erp-table-selection">
              <span>{selectedOnPage.length}개 선택</span>
              <Button variant="text" onClick={() => setSelected([])}>
                선택 해제
              </Button>
            </div>
          )}
          <div
            className="erp-table-scroll"
            tabIndex={0}
            role="region"
            aria-label={label + " 표"}
          >
            <table className="erp-table">
              <caption className="erp-sr-only">{label}</caption>
              <thead>
                <tr>
                  {selectable && (
                    <th scope="col" className="erp-table-check">
                      <SelectAll
                        checked={allSelected}
                        partial={selectedOnPage.length > 0 && !allSelected}
                        onChange={(checked) =>
                          setSelected(checked ? pageIds : [])
                        }
                      />
                    </th>
                  )}
                  {visible.map((column) => {
                    const active = query.sort?.columnId === column.id;
                    return (
                      <th
                        key={column.id}
                        scope="col"
                        data-align={column.align}
                        data-nowrap={column.nowrap}
                        aria-sort={
                          active
                            ? query.sort?.direction === "asc"
                              ? "ascending"
                              : "descending"
                            : undefined
                        }
                      >
                        {column.sortable ? (
                          <button
                            className="erp-table-sort"
                            type="button"
                            onClick={() =>
                              update({
                                sort: {
                                  columnId: column.id,
                                  direction:
                                    active && query.sort?.direction === "asc"
                                      ? "desc"
                                      : "asc",
                                },
                              })
                            }
                          >
                            {column.label}
                            <span aria-hidden="true">
                              {active
                                ? query.sort?.direction === "asc"
                                  ? "↑"
                                  : "↓"
                                : "↕"}
                            </span>
                          </button>
                        ) : (
                          column.label
                        )}
                      </th>
                    );
                  })}
                </tr>
              </thead>
              <tbody>
                {result.rows.map((row) => {
                  const rowId = getRowId(row);
                  return (
                    <tr
                      key={rowId}
                      data-selected={
                        selectable && selectedOnPage.includes(rowId)
                      }
                    >
                      {selectable && (
                        <td className="erp-table-check">
                          <label className="erp-table-check-target">
                            <input
                              type="checkbox"
                              aria-label={
                                (getRowLabel?.(row) ?? rowId) + " 선택"
                              }
                              checked={selectedOnPage.includes(rowId)}
                              onChange={(event) =>
                                setSelected((current) =>
                                  event.target.checked
                                    ? [
                                        ...new Set([
                                          ...current.filter((value) =>
                                            pageIds.includes(value),
                                          ),
                                          rowId,
                                        ]),
                                      ]
                                    : current.filter(
                                        (value) => value !== rowId,
                                      ),
                                )
                              }
                            />
                          </label>
                        </td>
                      )}
                      {visible.map((column) => {
                        const content = column.render
                          ? column.render(row)
                          : String(column.value(row) ?? "—");
                        return (
                          <td
                            key={column.id}
                            data-align={column.align}
                            data-nowrap={column.nowrap}
                          >
                            {onOpenRow && column.id === openColumnId ? (
                              <button
                                type="button"
                                className="erp-table-open"
                                onClick={() => onOpenRow(row)}
                              >
                                {content}
                              </button>
                            ) : (
                              content
                            )}
                          </td>
                        );
                      })}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          <div className="erp-table-footer">
            <p role="status" aria-live="polite">
              {result.total === rows.length
                ? `전체 ${rows.length}개`
                : `전체 ${rows.length}개 중 ${result.total}개`}{" "}
              · {result.page * effectiveQuery.pageSize + 1}–
              {result.page * effectiveQuery.pageSize + result.rows.length} 표시
            </p>
            {pageSize && result.pageCount > 1 && (
              <nav aria-label="페이지 이동" className="erp-table-pagination">
                <Button
                  variant="secondary"
                  disabled={result.page === 0}
                  onClick={() => update({ page: result.page - 1 })}
                >
                  이전
                </Button>
                <span>
                  {result.page + 1} / {result.pageCount}
                </span>
                <Button
                  variant="secondary"
                  disabled={result.page + 1 === result.pageCount}
                  onClick={() => update({ page: result.page + 1 })}
                >
                  다음
                </Button>
              </nav>
            )}
          </div>
        </>
      )}
    </section>
  );
}
