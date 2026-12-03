"use client";

import { cloneElement, useEffect, useId, useRef, useState } from "react";
import type { ReactElement, ReactNode } from "react";
import { Button } from "./button";

export function Dialog({
  open,
  onOpenChange,
  title,
  description,
  children,
  footer,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  description?: string;
  children?: ReactNode;
  footer?: ReactNode;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const descId = useId();
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (open && !el.open) el.showModal();
    else if (!open && el.open) el.close();
  }, [open]);
  return (
    <dialog
      ref={ref}
      className="erp-dialog"
      aria-labelledby={titleId}
      aria-describedby={description ? descId : undefined}
      onCancel={(event) => {
        event.preventDefault();
        onOpenChange(false);
      }}
    >
      <h2 id={titleId}>{title}</h2>
      {description && <p id={descId}>{description}</p>}
      {children}
      <div className="erp-dialog-footer">
        {footer ?? (
          <Button variant="secondary" onClick={() => onOpenChange(false)}>
            닫기
          </Button>
        )}
      </div>
    </dialog>
  );
}

export function Tooltip({
  label,
  children,
}: {
  label: string;
  children: ReactElement<{ "aria-describedby"?: string }>;
}) {
  const id = useId();
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const [dismissed, setDismissed] = useState(false);
  const visible = (hovered || focused) && !dismissed;
  return (
    <span
      className="erp-tooltip-wrap"
      onMouseEnter={() => {
        setHovered(true);
        setDismissed(false);
      }}
      onMouseLeave={() => setHovered(false)}
      onFocus={() => {
        setFocused(true);
        setDismissed(false);
      }}
      onBlur={() => setFocused(false)}
      onKeyDown={(e) => {
        if (e.key === "Escape") setDismissed(true);
      }}
    >
      {cloneElement(children, {
        "aria-describedby": [children.props["aria-describedby"], id]
          .filter(Boolean)
          .join(" "),
      })}
      <span id={id} role="tooltip" className="erp-tooltip" hidden={!visible}>
        {label}
      </span>
    </span>
  );
}

export function Toast({
  message,
  onDismiss,
  tone = "success",
}: {
  message: string;
  onDismiss: () => void;
  tone?: "success" | "error";
}) {
  return (
    <>
      <span className="erp-sr-only" role="status" aria-atomic="true">
        {tone === "success" ? message : ""}
      </span>
      <span className="erp-sr-only" role="alert" aria-atomic="true">
        {tone === "error" ? message : ""}
      </span>
      <div className={`erp-toast erp-toast--${tone}`} hidden={!message}>
        <span aria-hidden="true">{message}</span>
        <button
          type="button"
          className="erp-icon-button"
          aria-label="알림 닫기"
          onClick={onDismiss}
        >
          ×
        </button>
      </div>
    </>
  );
}
