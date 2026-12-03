"use client";

import { useState } from "react";
import { DataTable, Select, Status } from "@erp/ui-components";
import type { DataColumn, StatusTone } from "@erp/ui-components";

type Customer = {
  id: string;
  name: string;
  owner: string;
  date: string;
  status: string;
};
const records: Customer[] = [
  {
    id: "1",
    name: "모노 스튜디오",
    owner: "김 매니저",
    date: "2026-12-03",
    status: "진행 중",
  },
  {
    id: "2",
    name: "노스랩",
    owner: "박 매니저",
    date: "2026-12-02",
    status: "완료",
  },
  {
    id: "3",
    name: "브릿지 디자인",
    owner: "이 매니저",
    date: "2026-12-01",
    status: "검토 필요",
  },
  {
    id: "4",
    name: "온웨이브",
    owner: "최 매니저",
    date: "2026-11-30",
    status: "완료",
  },
  {
    id: "5",
    name: "포레스트",
    owner: "김 매니저",
    date: "2026-11-29",
    status: "진행 중",
  },
  {
    id: "6",
    name: "라이트웍스",
    owner: "박 매니저",
    date: "2026-11-28",
    status: "완료",
  },
  {
    id: "7",
    name: "스튜디오 나무",
    owner: "이 매니저",
    date: "2026-11-27",
    status: "검토 필요",
  },
  {
    id: "8",
    name: "블루랩",
    owner: "최 매니저",
    date: "2026-11-26",
    status: "진행 중",
  },
];
const tones: Record<string, StatusTone> = {
  "진행 중": "progress",
  완료: "success",
  "검토 필요": "warning",
};
const columns: DataColumn<Customer>[] = [
  {
    id: "name",
    label: "고객명",
    value: (row) => row.name,
    searchable: true,
    sortable: true,
  },
  {
    id: "owner",
    label: "담당자",
    value: (row) => row.owner,
    searchable: true,
    hideable: true,
  },
  { id: "date", label: "등록일", value: (row) => row.date, sortable: true },
  {
    id: "status",
    label: "상태",
    value: (row) => row.status,
    render: (row) => <Status tone={tones[row.status]}>{row.status}</Status>,
  },
];

export function TablePreview() {
  const [mode, setMode] = useState<"ready" | "empty" | "loading" | "error">(
    "ready",
  );
  return (
    <div className="min-w-0 space-y-4">
      <header>
        <h1 className="text-[1.375rem] font-semibold">공통 테이블</h1>
        <p className="text-erp-secondary">
          예시 고객 목록으로 검색과 정렬을 확인해 보세요.
        </p>
      </header>
      <div className="max-w-[220px]">
        <Select
          label="검수 상태"
          value={mode}
          onChange={(event) => setMode(event.target.value as typeof mode)}
          options={[
            { value: "ready", label: "데이터 있음" },
            { value: "empty", label: "빈 목록" },
            { value: "loading", label: "로딩" },
            { value: "error", label: "오류" },
          ]}
        />
      </div>
      <DataTable
        key={mode}
        label="고객 목록"
        rows={mode === "empty" ? [] : records}
        columns={columns}
        getRowId={(row) => row.id}
        getRowLabel={(row) => row.name}
        searchLabel="고객 검색"
        filters={[
          {
            columnId: "status",
            label: "상태",
            options: Object.keys(tones).map((value) => ({
              value,
              label: value,
            })),
          },
        ]}
        columnVisibility
        selectable
        pageSize={5}
        state={mode === "empty" ? "ready" : mode}
        onRetry={() => setMode("ready")}
        emptyTitle="아직 등록된 고객이 없어요"
      />
    </div>
  );
}
