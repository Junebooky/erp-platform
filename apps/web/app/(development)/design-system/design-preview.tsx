"use client";

import { useState } from "react";
import {
  Button,
  Checkbox,
  Dialog,
  EmptyState,
  ErrorState,
  Input,
  Radio,
  Select,
  Skeleton,
  Status,
  Switch,
  Textarea,
  Toast,
  Tooltip,
} from "@erp/ui-components";

export function DesignPreview({ embedded = false }: { embedded?: boolean }) {
  const Container = embedded ? "div" : "main";
  const [name, setName] = useState("");
  const [owner, setOwner] = useState("");
  const [memo, setMemo] = useState("");
  const [more, setMore] = useState(false);
  const [attempted, setAttempted] = useState(false);
  const [toast, setToast] = useState("");
  const [checked, setChecked] = useState(false);
  const [radio, setRadio] = useState("email");
  const [enabled, setEnabled] = useState(false);
  const [confirm, setConfirm] = useState(false);
  const [removed, setRemoved] = useState(false);
  const [recovered, setRecovered] = useState(false);

  return (
    <Container
      className={
        embedded ? "max-w-[920px]" : "mx-auto max-w-[920px] px-4 py-8 sm:px-6"
      }
    >
      <header className="mb-6">
        <p className="text-erp-secondary">개발용 미리보기 · 예시 데이터</p>
        <h1 className="text-[1.375rem] font-semibold">디자인 시스템</h1>
      </header>
      <div className="grid gap-4 md:grid-cols-2">
        <section
          aria-labelledby="form-title"
          className="min-w-0 rounded-erp border border-erp-border bg-erp-surface p-4"
        >
          <h2 id="form-title" className="mb-4 text-base font-semibold">
            새 고객 등록
          </h2>
          <form
            className="grid gap-3"
            noValidate
            onSubmit={(e) => {
              e.preventDefault();
              setAttempted(true);
              if (name.trim())
                setToast(name.trim() + " 고객 등록을 확인했어요. (예시)");
              else e.currentTarget.querySelector("input")?.focus();
            }}
          >
            <Input
              label="고객사 이름"
              required
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                setToast("");
              }}
              placeholder="회사 이름"
              error={
                attempted && !name.trim()
                  ? "고객사 이름을 입력해 주세요."
                  : undefined
              }
            />
            <Select
              label="담당자 (선택)"
              value={owner}
              onChange={(e) => setOwner(e.target.value)}
              placeholder="담당자 선택"
              options={[
                { value: "none", label: "미지정" },
                { value: "a", label: "예시 담당자 A" },
                { value: "b", label: "예시 담당자 B" },
              ]}
            />
            <Button
              variant="text"
              aria-expanded={more}
              onClick={() => setMore(!more)}
            >
              {more ? "추가 정보 접기" : "추가 정보 입력"}
            </Button>
            {more && (
              <Textarea
                label="메모 (선택)"
                value={memo}
                onChange={(e) => setMemo(e.target.value)}
                placeholder="필요한 내용을 남겨 주세요."
              />
            )}
            <Button type="submit">고객 등록하기</Button>
            <Toast message={toast} onDismiss={() => setToast("")} />
          </form>
        </section>
        <section
          aria-labelledby="states-title"
          className="grid content-start gap-3 min-w-0 rounded-erp border border-erp-border bg-erp-surface p-4"
        >
          <h2 id="states-title" className="text-base font-semibold">
            업무 상태
          </h2>
          <div className="flex flex-wrap gap-3">
            <Status tone="progress">진행 중</Status>
            <Status tone="success">완료</Status>
            <Status tone="warning">검토 필요</Status>
            <Status tone="error">오류</Status>
          </div>
          <div className="border-t border-erp-border pt-3">
            <Checkbox
              label="담당자에게 알리기 (예시)"
              checked={checked}
              onChange={(e) => setChecked(e.target.checked)}
            />
            <fieldset>
              <legend className="font-semibold">연락 방법</legend>
              <Radio
                label="이메일"
                name="contact"
                value="email"
                checked={radio === "email"}
                onChange={() => setRadio("email")}
              />
              <Radio
                label="전화"
                name="contact"
                value="phone"
                checked={radio === "phone"}
                onChange={() => setRadio("phone")}
              />
            </fieldset>
            <Switch
              label="업무 알림 (예시)"
              checked={enabled}
              onCheckedChange={setEnabled}
            />
          </div>
          <div className="flex flex-wrap gap-2">
            <Tooltip label="예시 화면의 삭제 확인 기능이에요.">
              <Button
                variant="secondary"
                onClick={() => setConfirm(true)}
                disabled={removed}
              >
                예시 고객 삭제
              </Button>
            </Tooltip>
            {removed && (
              <Button variant="text" onClick={() => setRemoved(false)}>
                예시 복원하기
              </Button>
            )}
            <Button disabled>사용할 수 없어요</Button>
            <Button loading>저장하기</Button>
          </div>
          <Dialog
            open={confirm}
            onOpenChange={setConfirm}
            title="이 고객을 삭제할까요?"
            description="예시 고객을 화면에서만 삭제해요. 실제 데이터는 변경되지 않아요."
            footer={
              <>
                <Button variant="secondary" onClick={() => setConfirm(false)}>
                  취소
                </Button>
                <Button
                  variant="danger"
                  onClick={() => {
                    setRemoved(true);
                    setConfirm(false);
                  }}
                >
                  삭제하기
                </Button>
              </>
            }
          />
        </section>
        <section
          aria-labelledby="empty-title"
          className="min-w-0 rounded-erp border border-erp-border bg-erp-surface p-4"
        >
          <h2 id="empty-title" className="text-base font-semibold">
            빈 화면
          </h2>
          <EmptyState
            title="아직 등록된 고객이 없어요"
            description="첫 번째 고객을 등록해 보세요."
            action={
              <Button
                onClick={() =>
                  document
                    .querySelector<HTMLInputElement>("main input")
                    ?.focus()
                }
              >
                고객 등록하기
              </Button>
            }
          />
        </section>
        <section
          aria-labelledby="error-title"
          className="grid gap-3 min-w-0 rounded-erp border border-erp-border bg-erp-surface p-4"
        >
          <h2 id="error-title" className="text-base font-semibold">
            오류와 로딩
          </h2>
          {recovered ? (
            <Status tone="success">정보를 불러왔어요. (예시)</Status>
          ) : (
            <ErrorState
              title="정보를 불러오지 못했어요"
              description="잠시 후 다시 시도해 주세요."
              action={
                <Button onClick={() => setRecovered(true)}>
                  다시 시도하기
                </Button>
              }
            />
          )}
          <Skeleton />
        </section>
      </div>
      <p className="mt-4 text-erp-secondary">
        이 화면은 UI 검증용이에요. 실제 고객 데이터나 외부 서비스와 연결되지
        않아요.
      </p>
    </Container>
  );
}
