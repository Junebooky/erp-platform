import type { ReactNode } from "react";

export type StatusTone =
  "success" | "progress" | "warning" | "error" | "neutral";

const paths: Record<StatusTone, ReactNode> = {
  success: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="m8 12 3 3 5-6" />
    </>
  ),
  progress: (
    <>
      <circle cx="12" cy="12" r="9" />
      <circle cx="12" cy="12" r="2" fill="currentColor" />
    </>
  ),
  warning: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 7v5l3 2" />
    </>
  ),
  error: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 7v6m0 3h.01" />
    </>
  ),
  neutral: <circle cx="12" cy="12" r="9" />,
};

export function Status({
  tone = "neutral",
  children,
}: {
  tone?: StatusTone;
  children: ReactNode;
}) {
  return (
    <span className={`erp-status erp-status--${tone}`}>
      <svg
        width="16"
        height="16"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        {paths[tone]}
      </svg>
      {children}
    </span>
  );
}

export function EmptyState({
  title,
  description,
  action,
}: {
  title: string;
  description?: string;
  action?: ReactNode;
}) {
  return (
    <div className="erp-state">
      <h3>{title}</h3>
      {description && <p>{description}</p>}
      {action}
    </div>
  );
}
export function ErrorState({
  title,
  description,
  action,
}: {
  title: string;
  description?: string;
  action?: ReactNode;
}) {
  return (
    <div className="erp-state">
      <div role="alert">
        <h3>{title}</h3>
        {description && <p>{description}</p>}
      </div>
      {action}
    </div>
  );
}
export function Skeleton({
  label = "정보를 불러오고 있어요.",
}: {
  label?: string;
}) {
  return (
    <div className="erp-skeleton" role="status">
      <span className="erp-skeleton-line" aria-hidden="true" />
      <span
        className="erp-skeleton-line erp-skeleton-short"
        aria-hidden="true"
      />
      <span>{label}</span>
    </div>
  );
}

// Display state only; access must be decided and enforced by the caller/server.
export function PermissionState({ action }: { action?: ReactNode }) {
  return (
    <EmptyState
      title="이 정보를 볼 수 있는 권한이 없어요."
      description="필요하다면 관리자에게 문의해 주세요."
      action={action}
    />
  );
}
