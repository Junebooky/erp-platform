"use client";

import { useRef, useState } from "react";
import {
  Button,
  DataTable,
  DataViews,
  DetailPanel,
  SchemaForm,
  Select,
  Status,
  Toast,
  isFormDirty,
  useDetailPanelClose,
} from "@erp/ui-components";
import type {
  DataColumn,
  DataTableProps,
  FormField,
  FormValues,
  SchemaFormProps,
  StatusTone,
  ViewSchema,
} from "@erp/ui-components";

type Customer = {
  id: string;
  name: string;
  owner: string;
  date: string;
  status: string;
  memo?: string;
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
  {
    id: "date",
    label: "등록일",
    value: (row) => row.date,
    sortable: true,
    nowrap: true,
  },
  {
    id: "status",
    label: "상태",
    value: (row) => row.status,
    nowrap: true,
    render: (row) => <Status tone={tones[row.status]}>{row.status}</Status>,
  },
];

const fields: FormField[] = [
  {
    id: "name",
    label: "고객사 이름",
    type: "text",
    required: true,
    requiredMessage: "고객사 이름을 입력해 주세요.",
    maxLength: 100,
  },
  {
    id: "owner",
    label: "담당자",
    type: "text",
    required: true,
    requiredMessage: "담당자 이름을 입력해 주세요.",
    maxLength: 100,
  },
  {
    id: "status",
    label: "상태",
    type: "select",
    required: true,
    options: Object.keys(tones).map((value) => ({ value, label: value })),
  },
  {
    id: "memo",
    label: "메모 (선택)",
    type: "textarea",
    advanced: true,
    maxLength: 500,
    placeholder: "필요한 내용을 남겨 주세요.",
  },
];
const toValues = (row: Customer): FormValues => ({
  name: row.name,
  owner: row.owner,
  status: row.status,
  memo: row.memo ?? "",
});

function PanelForm(props: Omit<SchemaFormProps, "onCancel">) {
  const requestClose = useDetailPanelClose();
  return <SchemaForm {...props} focusOnMount onCancel={requestClose} />;
}

const viewSchema: ViewSchema<Customer> = {
  views: ["table", "kanban", "calendar", "card"],
  title: (row) => row.name,
  meta: (row) => row.owner + " · " + row.date,
  status: (row) => <Status tone={tones[row.status]}>{row.status}</Status>,
  kanban: {
    groups: Object.keys(tones).map((status) => ({ id: status, label: status })),
    getGroup: (row) => row.status,
  },
  calendar: { initialMonth: "2026-12", getDate: (row) => row.date },
};

function MultiViewPreview(props: DataTableProps<Customer>) {
  return <DataViews {...props} schema={viewSchema} />;
}

export function TablePreview({ multiView = false }: { multiView?: boolean }) {
  const [customers, setCustomers] = useState(records);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState<FormValues>({});
  const [message, setMessage] = useState("");
  const active = customers.find((row) => row.id === activeId);
  const dirty = Boolean(
    active && editing && isFormDirty(fields, toValues(active), draft),
  );
  function openCustomer(row: Customer) {
    setActiveId(row.id);
    setDraft(toValues(row));
    setEditing(false);
    setMessage("");
  }
  function closeCustomer() {
    setActiveId(null);
    setEditing(false);
    setDraft({});
    setMessage("");
  }
  function saveCustomer(values: FormValues) {
    if (!active) return;
    setCustomers((current) =>
      current.map((row) =>
        row.id === active.id
          ? {
              ...row,
              name: values.name,
              owner: values.owner,
              status: values.status,
              memo: values.memo,
            }
          : row,
      ),
    );
    setEditing(false);
    setMessage("예시 정보를 저장했어요.");
  }

  const [mode, setMode] = useState<
    "ready" | "empty" | "loading" | "error" | "denied"
  >("ready");
  const View = multiView ? MultiViewPreview : DataTable<Customer>;
  return (
    <div className="min-w-0 space-y-4">
      <header>
        <h1
          ref={headingRef}
          tabIndex={-1}
          className="text-[1.375rem] font-semibold"
        >
          {multiView ? "공통 데이터 뷰" : "공통 테이블"}
        </h1>
        <p className="text-erp-secondary">
          {multiView
            ? "같은 정보를 원하는 방식으로 확인해 보세요. 캘린더는 등록일 기준이에요."
            : "예시 고객 목록으로 검색과 정렬을 확인해 보세요."}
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
            { value: "denied", label: "권한 제한" },
          ]}
        />
      </div>
      <View
        key={mode}
        label="고객 목록"
        rows={mode === "empty" || mode === "denied" ? [] : customers}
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
        openColumnId="name"
        onOpenRow={openCustomer}
      />
      <DetailPanel
        open={Boolean(active)}
        title="고객 정보"
        dirty={dirty}
        onClose={closeCustomer}
        returnFocusRef={headingRef}
      >
        {active && (
          <div className="space-y-4">
            <h3 className="text-[1.375rem] font-semibold break-words">
              {active.name}
            </h3>
            {editing ? (
              <PanelForm
                label="고객 정보 수정"
                fields={fields}
                values={draft}
                onChange={setDraft}
                onSubmit={saveCustomer}
              />
            ) : (
              <>
                <dl className="grid gap-3">
                  <div>
                    <dt className="text-erp-secondary">담당자</dt>
                    <dd className="break-words">{active.owner}</dd>
                  </div>
                  <div>
                    <dt className="text-erp-secondary">상태</dt>
                    <dd>
                      <Status tone={tones[active.status]}>
                        {active.status}
                      </Status>
                    </dd>
                  </div>
                  <div>
                    <dt className="text-erp-secondary">등록일</dt>
                    <dd>{active.date}</dd>
                  </div>
                  {active.memo && (
                    <div>
                      <dt className="text-erp-secondary">메모</dt>
                      <dd className="whitespace-pre-wrap break-words">
                        {active.memo}
                      </dd>
                    </div>
                  )}
                </dl>
                <Button
                  variant="secondary"
                  onClick={() => {
                    setDraft(toValues(active));
                    setEditing(true);
                    setMessage("");
                  }}
                >
                  수정하기
                </Button>
                <Toast message={message} onDismiss={() => setMessage("")} />
              </>
            )}
            <p className="text-erp-secondary">
              개발 검수용 예시 정보예요. 실제 데이터는 저장하지 않아요.
            </p>
          </div>
        )}
      </DetailPanel>
    </div>
  );
}
