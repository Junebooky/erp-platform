export type ViewKind = "table" | "kanban" | "calendar" | "card";

export type ViewGroup = { id: string; label: string };

export function availableViews(
  views: readonly ViewKind[],
  hasGroups: boolean,
  hasDate: boolean,
) {
  return [...new Set(views)]
    .filter((view) => view !== "kanban" || hasGroups)
    .filter((view) => view !== "calendar" || hasDate);
}

export function groupViewRows<T>(
  rows: readonly T[],
  groups: readonly ViewGroup[],
  getGroup: (row: T) => string | null | undefined,
) {
  const buckets = new Map(groups.map((group) => [group.id, [] as T[]]));
  const other: T[] = [];
  for (const row of rows) {
    const id = getGroup(row);
    const bucket = id == null ? undefined : buckets.get(id);
    if (bucket) bucket.push(row);
    else other.push(row);
  }
  return {
    groups: groups.map((group) => ({ ...group, rows: buckets.get(group.id)! })),
    other,
  };
}

// Civil dates only, not timestamps. UTC methods avoid local timezone shifts.
export function parseViewDate(value: string | null | undefined) {
  if (!value || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return null;
  const date = new Date(value + "T00:00:00.000Z");
  return Number.isFinite(date.getTime()) &&
    date.toISOString().slice(0, 10) === value
    ? value
    : null;
}

export function monthCells(month: string): (string | null)[] {
  const first = parseViewDate(month + "-01");
  if (!first) return [];
  const date = new Date(first + "T00:00:00.000Z");
  const offset = date.getUTCDay();
  date.setUTCMonth(date.getUTCMonth() + 1, 0);
  const days = date.getUTCDate();
  return Array.from(
    { length: Math.ceil((offset + days) / 7) * 7 },
    (_, index) => {
      const day = index - offset + 1;
      return day >= 1 && day <= days
        ? month + "-" + String(day).padStart(2, "0")
        : null;
    },
  );
}

export function shiftViewMonth(month: string, offset: number) {
  const first = parseViewDate(month + "-01");
  if (!first || !Number.isInteger(offset)) return month;
  const date = new Date(first + "T00:00:00.000Z");
  date.setUTCMonth(date.getUTCMonth() + offset);
  if (!Number.isFinite(date.getTime())) return month;
  const next = date.toISOString().slice(0, 7);
  return parseViewDate(next + "-01") ? next : month;
}

export function calendarViewRows<T>(
  rows: readonly T[],
  month: string,
  getDate: (row: T) => string | null | undefined,
) {
  const days = new Map<string, T[]>();
  const undated: T[] = [];
  let outside = 0;
  for (const row of rows) {
    const date = parseViewDate(getDate(row));
    if (!date) undated.push(row);
    else if (date.slice(0, 7) !== month) outside++;
    else {
      const bucket = days.get(date) ?? [];
      bucket.push(row);
      days.set(date, bucket);
    }
  }
  return { days, undated, outside };
}
