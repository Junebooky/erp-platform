"use client";

import { useState } from "react";
import type { ReactNode } from "react";
import { Button } from "./button";
import { Input, Select } from "./fields";
import { DataTable } from "./data-table";
import type { DataTableProps } from "./data-table";
import { EmptyState, ErrorState, PermissionState, Skeleton } from "./states";
import { queryTable } from "./table-model";
import {
  availableViews,
  calendarViewRows,
  groupViewRows,
  monthCells,
  parseViewDate,
  shiftViewMonth,
} from "./view-model";
import type { ViewGroup, ViewKind } from "./view-model";

export type ViewSchema<T> = {
  views: readonly ViewKind[];
  title: (row: T) => string;
  meta?: (row: T) => ReactNode;
  status?: (row: T) => ReactNode;
  kanban?: {
    groups: readonly ViewGroup[];
    getGroup: (row: T) => string | null | undefined;
  };
  calendar?: {
    initialMonth: string;
    getDate: (row: T) => string | null | undefined;
  };
};
export type DataViewsProps<T> = DataTableProps<T> & { schema: ViewSchema<T> };
const labels: Record<ViewKind, string> = {
  table: "테이블",
  kanban: "칸반",
  calendar: "캘린더",
  card: "카드",
};

function RecordCard<T>({
  row,
  schema,
  onOpenRow,
  compact = false,
}: {
  row: T;
  compact?: boolean;
  schema: ViewSchema<T>;
  onOpenRow?: (row: T) => void;
}) {
  return (
    <article className="erp-view-card">
      {schema.status && <div>{schema.status(row)}</div>}
      {onOpenRow ? (
        <button
          type="button"
          className="erp-view-title"
          onClick={() => onOpenRow(row)}
        >
          {schema.title(row)}
        </button>
      ) : (
        <h3 className="erp-view-title">{schema.title(row)}</h3>
      )}
      {!compact && schema.meta && (
        <div className="erp-view-meta">{schema.meta(row)}</div>
      )}
    </article>
  );
}

function CalendarView<T>({
  rows,
  schema,
  month,
  setMonth,
  getRowId,
  onOpenRow,
}: {
  rows: readonly T[];
  schema: ViewSchema<T>;
  month: string;
  setMonth: (month: string) => void;
  getRowId: (row: T) => string;
  onOpenRow?: (row: T) => void;
}) {
  const config = schema.calendar!;
  const { days, undated, outside } = calendarViewRows(
    rows,
    month,
    config.getDate,
  );
  const cells = monthCells(month);
  const entries = [...days.entries()].sort(([a], [b]) => a.localeCompare(b));
  const monthLabel = month.slice(0, 4) + "년 " + Number(month.slice(5)) + "월";
  const previous = shiftViewMonth(month, -1);
  const next = shiftViewMonth(month, 1);
  const card = (row: T, compact = false) => (
    <RecordCard
      key={getRowId(row)}
      row={row}
      compact={compact}
      schema={schema}
      onOpenRow={onOpenRow}
    />
  );
  return (
    <section aria-label="월간 캘린더" className="erp-calendar">
      <header className="erp-calendar-header">
        <h3 aria-live="polite">{monthLabel}</h3>
        <div className="erp-calendar-nav">
          <Button
            variant="secondary"
            disabled={previous === month}
            onClick={() => setMonth(previous)}
          >
            이전 달
          </Button>
          <Button
            variant="secondary"
            disabled={next === month}
            onClick={() => setMonth(next)}
          >
            다음 달
          </Button>
        </div>
      </header>
      <div className="erp-calendar-grid" aria-label={monthLabel + " 달력"}>
        {["일", "월", "화", "수", "목", "금", "토"].map((day) => (
          <div key={day} className="erp-calendar-weekday">
            {day}
          </div>
        ))}
        {cells.map((date, index) => (
          <div
            key={date ?? "blank-" + index}
            className="erp-calendar-day"
            data-blank={!date}
          >
            {date && (
              <>
                <time dateTime={date} aria-label={date}>
                  {Number(date.slice(8))}일
                </time>
                {(days.get(date) ?? []).map((row) => card(row, true))}
              </>
            )}
          </div>
        ))}
      </div>
      <div
        className="erp-calendar-agenda"
        aria-label={monthLabel + " 일정 목록"}
      >
        {entries.map(([date, records]) => (
          <section key={date}>
            <h4>
              <time dateTime={date}>
                {Number(date.slice(5, 7))}월 {Number(date.slice(8))}일
              </time>
            </h4>
            <div className="erp-view-cards">
              {records.map((row) => card(row))}
            </div>
          </section>
        ))}
      </div>
      {!entries.length && (
        <EmptyState
          title="이번 달에 표시할 일정이 없어요"
          description={outside ? "다른 달의 일정을 확인해 보세요." : undefined}
        />
      )}
      {outside > 0 && (
        <p className="erp-view-meta">다른 달에 {outside}개 있어요.</p>
      )}
      {undated.length > 0 && (
        <section className="erp-calendar-undated">
          <h3>날짜 확인 필요 ({undated.length})</h3>
          <div className="erp-view-cards">
            {undated.map((row) => card(row))}
          </div>
        </section>
      )}
    </section>
  );
}

// Same authorized input rows and search/filter across views. This component
// never writes data. The application owns detail opening and persistence.
export function DataViews<T>({
  schema,
  rows,
  columns,
  filters = [],
  searchLabel,
  state = "ready",
  onRetry,
  emptyTitle = "아직 등록된 정보가 없어요",
  emptyAction,
  onOpenRow,
  getRowId,
  ...table
}: DataViewsProps<T>) {
  const enabled = availableViews(
    schema.views,
    Boolean(schema.kanban),
    Boolean(
      schema.calendar && parseViewDate(schema.calendar.initialMonth + "-01"),
    ),
  );
  const [requested, setRequested] = useState<ViewKind>(enabled[0] ?? "table");
  const [search, setSearch] = useState("");
  const [conditions, setConditions] = useState<Record<string, string>>({});
  const [month, setMonth] = useState(schema.calendar?.initialMonth ?? "");
  const active = enabled.includes(requested) ? requested : enabled[0];
  const canSearch = Boolean(
    searchLabel && columns.some((column) => column.searchable),
  );
  const allowedFilters = filters.filter((filter) =>
    columns.some((column) => column.id === filter.columnId),
  );
  const effectiveSearch = canSearch ? search : "";
  const effectiveFilters = Object.fromEntries(
    allowedFilters.map((filter) => [
      filter.columnId,
      conditions[filter.columnId] ?? "",
    ]),
  );
  const result = queryTable(state === "ready" ? rows : [], columns, {
    search: effectiveSearch,
    filters: effectiveFilters,
    page: 0,
    pageSize: Math.max(1, rows.length),
  });
  const filtered = Boolean(
    effectiveSearch.trim() || Object.values(effectiveFilters).some(Boolean),
  );
  const reset = () => {
    setSearch("");
    setConditions({});
  };
  const card = (row: T) => (
    <RecordCard
      key={getRowId(row)}
      row={row}
      schema={schema}
      onOpenRow={onOpenRow}
    />
  );
  if (!active) return null;
  const grouped =
    active === "kanban" && schema.kanban
      ? groupViewRows(result.rows, schema.kanban.groups, schema.kanban.getGroup)
      : null;
  return (
    <section
      className="erp-data-views"
      aria-label={table.label + " 보기"}
      aria-busy={state === "loading" || undefined}
    >
      {state !== "denied" && enabled.length > 1 && (
        <div role="group" aria-label="보기 방식" className="erp-view-switch">
          {enabled.map((view) => (
            <Button
              key={view}
              variant="text"
              aria-pressed={active === view}
              onClick={() => setRequested(view)}
            >
              {labels[view]}
            </Button>
          ))}
        </div>
      )}
      {state === "ready" && (canSearch || allowedFilters.length > 0) && (
        <div className="erp-table-toolbar erp-view-toolbar">
          {canSearch && (
            <Input
              type="search"
              label={searchLabel!}
              placeholder={searchLabel}
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />
          )}
          {allowedFilters.map((filter) => (
            <Select
              key={filter.columnId}
              label={filter.label}
              value={conditions[filter.columnId] ?? ""}
              onChange={(event) =>
                setConditions((current) => ({
                  ...current,
                  [filter.columnId]: event.target.value,
                }))
              }
              options={[{ value: "", label: "전체" }, ...filter.options]}
            />
          ))}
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
          {active !== "table" && (
            <p className="erp-view-count" role="status">
              {result.total}개{active === "calendar" ? " 검색 결과" : " 표시"}
            </p>
          )}
          {active === "table" && (
            <DataTable
              key={JSON.stringify([effectiveSearch, effectiveFilters])}
              {...table}
              rows={result.rows}
              columns={columns}
              getRowId={getRowId}
              onOpenRow={onOpenRow}
            />
          )}
          {grouped && (
            <div
              className="erp-kanban"
              role="region"
              aria-label="칸반 보드"
              tabIndex={0}
            >
              {[
                ...grouped.groups,
                ...(grouped.other.length
                  ? [{ id: "", label: "상태 확인 필요", rows: grouped.other }]
                  : []),
              ].map((group, index) => (
                <section
                  key={index}
                  className="erp-kanban-column"
                  aria-label={group.label}
                >
                  <h3>
                    {group.label} <span>{group.rows.length}개</span>
                  </h3>
                  {group.rows.map(card)}
                </section>
              ))}
            </div>
          )}
          {active === "card" && (
            <div
              className="erp-view-cards"
              role="region"
              aria-label="카드 목록"
            >
              {result.rows.map(card)}
            </div>
          )}
          {active === "calendar" && schema.calendar && (
            <CalendarView
              rows={result.rows}
              schema={schema}
              month={
                parseViewDate(month + "-01")
                  ? month
                  : schema.calendar.initialMonth
              }
              setMonth={setMonth}
              getRowId={getRowId}
              onOpenRow={onOpenRow}
            />
          )}
        </>
      )}
    </section>
  );
}
