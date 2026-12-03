"use client";

import {
  createContext,
  useContext,
  useEffect,
  useId,
  useRef,
  useState,
} from "react";
import type { ReactNode, RefObject } from "react";
import { Button } from "./button";

export type DetailPanelProps = {
  open: boolean;
  title: string;
  dirty?: boolean;
  busy?: boolean;
  onClose: () => void;
  returnFocusRef?: RefObject<HTMLElement | null>;
  children: ReactNode;
};

const DetailPanelCloseContext = createContext<(() => void) | null>(null);

export function useDetailPanelClose() {
  const close = useContext(DetailPanelCloseContext);
  if (!close) throw new Error("useDetailPanelClose requires a DetailPanel");
  return close;
}

// Native modal drawer keeps the underlying table mounted and restores focus.
export function DetailPanel({
  open,
  title,
  dirty = false,
  busy = false,
  onClose,
  returnFocusRef,
  children,
}: DetailPanelProps) {
  const panel = useRef<HTMLDialogElement>(null);
  const continueButton = useRef<HTMLButtonElement>(null);
  const previousFocus = useRef<HTMLElement | null>(null);
  const opener = useRef<HTMLElement | null>(null);
  const titleId = useId();
  const [confirm, setConfirm] = useState(false);

  useEffect(() => {
    const element = panel.current;
    if (!element) return;
    if (open && !element.open) {
      opener.current =
        document.activeElement instanceof HTMLElement
          ? document.activeElement
          : null;
      element.showModal();
    } else if (!open && element.open) {
      element.close();
      const target = opener.current;
      if (target?.isConnected && target.getClientRects().length) target.focus();
      if (!target || document.activeElement !== target)
        returnFocusRef?.current?.focus();
      opener.current = null;
    }
  }, [open, returnFocusRef]);

  useEffect(() => {
    if (!open) return;
    if (confirm) continueButton.current?.focus();
    else if (previousFocus.current) {
      previousFocus.current.focus();
      previousFocus.current = null;
    }
  }, [confirm, open]);

  useEffect(() => {
    if (!open || !dirty) return;
    const warn = (event: BeforeUnloadEvent) => {
      event.preventDefault();
      event.returnValue = "";
    };
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [open, dirty]);

  function close() {
    previousFocus.current = null;
    setConfirm(false);
    onClose();
  }
  function requestClose() {
    if (busy) return;
    if (dirty) {
      previousFocus.current =
        document.activeElement instanceof HTMLElement
          ? document.activeElement
          : null;
      setConfirm(true);
    } else close();
  }

  return (
    <dialog
      ref={panel}
      className="erp-detail-panel"
      aria-labelledby={titleId}
      onCancel={(event) => {
        event.preventDefault();
        if (confirm) setConfirm(false);
        else requestClose();
      }}
    >
      <div className="erp-detail-inner">
        <header className="erp-detail-header">
          <h2 id={titleId}>{title}</h2>
          <button
            type="button"
            className="erp-detail-close"
            aria-label="상세 패널 닫기"
            disabled={busy || confirm}
            onClick={requestClose}
          >
            <svg
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.7"
              strokeLinecap="round"
              aria-hidden="true"
            >
              <path d="m6 6 12 12M18 6 6 18" />
            </svg>
          </button>
        </header>
        <div className="erp-detail-body">
          <DetailPanelCloseContext.Provider value={requestClose}>
            <div hidden={confirm}>{children}</div>
          </DetailPanelCloseContext.Provider>
          {confirm && (
            <section className="erp-detail-confirm" aria-label="변경사항 확인">
              <h3>변경사항을 저장하지 않고 닫을까요?</h3>
              <p>지금 수정한 내용은 저장되지 않아요.</p>
              <div className="erp-form-actions">
                <button
                  ref={continueButton}
                  className="erp-button erp-button--secondary"
                  type="button"
                  onClick={() => setConfirm(false)}
                >
                  계속 수정하기
                </button>
                <Button variant="danger" onClick={close}>
                  저장하지 않고 닫기
                </Button>
              </div>
            </section>
          )}
        </div>
      </div>
    </dialog>
  );
}
