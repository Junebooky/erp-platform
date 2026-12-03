"use client";

import { useEffect, useId, useRef, useState } from "react";
import type { ReactNode } from "react";
import { activeShellItem, visibleShellGroups } from "./shell-navigation";
import type { ShellGroup, ShellItem } from "./shell-navigation";

type ShellIconName =
  ShellItem["icon"] | "menu" | "close" | "collapse" | "expand" | "chevron";

function ShellIcon({ name }: { name: ShellIconName }) {
  const paths: Record<ShellIconName, ReactNode> = {
    home: (
      <>
        <path d="m3 10 9-7 9 7v10H3z" />
        <path d="M9 20v-7h6v7" />
      </>
    ),
    palette: (
      <>
        <circle cx="12" cy="12" r="9" />
        <path d="M12 3v18M3 12h18" />
      </>
    ),
    blocks: (
      <>
        <rect x="3" y="3" width="7" height="7" rx="1" />
        <rect x="14" y="3" width="7" height="7" rx="1" />
        <rect x="3" y="14" width="7" height="7" rx="1" />
        <rect x="14" y="14" width="7" height="7" rx="1" />
      </>
    ),
    list: (
      <>
        <path d="M9 6h12M9 12h12M9 18h12M3 6h1M3 12h1M3 18h1" />
      </>
    ),
    calendar: (
      <>
        <rect x="3" y="5" width="18" height="16" rx="2" />
        <path d="M7 3v4m10-4v4M3 10h18" />
      </>
    ),
    settings: (
      <>
        <circle cx="12" cy="12" r="3" />
        <path d="M12 2v3m0 14v3M2 12h3m14 0h3M5 5l2 2m10 10 2 2M19 5l-2 2M7 17l-2 2" />
      </>
    ),
    menu: <path d="M4 6h16M4 12h16M4 18h16" />,
    close: <path d="m6 6 12 12M18 6 6 18" />,
    collapse: (
      <>
        <rect x="3" y="4" width="18" height="16" rx="2" />
        <path d="M9 4v16m7-11-3 3 3 3" />
      </>
    ),
    expand: (
      <>
        <rect x="3" y="4" width="18" height="16" rx="2" />
        <path d="M9 4v16m4-11 3 3-3 3" />
      </>
    ),
    chevron: <path d="m9 6 6 6-6 6" />,
  };
  return (
    <svg
      width="18"
      height="18"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {paths[name]}
    </svg>
  );
}

export type ShellLinkProps = {
  item: ShellItem;
  active: boolean;
  className: string;
  title?: string;
  onClick: () => void;
  children: ReactNode;
};

export type ApplicationShellProps = {
  workspaceName: string;
  groups: readonly ShellGroup[];
  activeHref: string;
  children: ReactNode;
  renderLink?: (props: ShellLinkProps) => ReactNode;
};

function DefaultLink({
  item,
  active,
  className,
  title,
  onClick,
  children,
}: ShellLinkProps) {
  return (
    <a
      href={item.href}
      className={className}
      aria-current={active ? "page" : undefined}
      title={title}
      onClick={onClick}
    >
      {children}
    </a>
  );
}

function MenuGroups({
  groups,
  activeHref,
  compact,
  closed,
  onToggle,
  onNavigate,
  renderLink,
}: {
  groups: readonly ShellGroup[];
  activeHref: string;
  compact: boolean;
  closed: readonly string[];
  onToggle: (id: string) => void;
  onNavigate: () => void;
  renderLink: (props: ShellLinkProps) => ReactNode;
}) {
  const prefix = useId();
  return (
    <nav aria-label="주 메뉴" className="erp-shell-nav">
      {visibleShellGroups(groups).map((group) => {
        const open = compact || !closed.includes(group.id);
        const id = prefix + group.id;
        return (
          <div className="erp-shell-group" key={group.id}>
            {!compact && (
              <button
                type="button"
                className="erp-shell-group-toggle"
                aria-expanded={open}
                aria-controls={id}
                onClick={() => onToggle(group.id)}
              >
                <span>{group.label}</span>
                <span data-expanded={open}>
                  <ShellIcon name="chevron" />
                </span>
              </button>
            )}
            <ul id={id} hidden={!open}>
              {group.items.map((item) => (
                <li key={item.id}>
                  {renderLink({
                    item,
                    active: item.href === activeHref,
                    className: "erp-shell-link",
                    title: compact ? item.label : undefined,
                    onClick: onNavigate,
                    children: (
                      <>
                        <ShellIcon name={item.icon} />
                        <span
                          className={
                            compact ? "erp-sr-only" : "erp-shell-label"
                          }
                        >
                          {item.label}
                        </span>
                      </>
                    ),
                  })}
                </li>
              ))}
            </ul>
          </div>
        );
      })}
    </nav>
  );
}

// Shared navigation layout; authorization is enforced by the application, not this component.
export function ApplicationShell({
  workspaceName,
  groups,
  activeHref,
  children,
  renderLink = DefaultLink,
}: ApplicationShellProps) {
  const [compact, setCompact] = useState(false);
  const [closed, setClosed] = useState<string[]>([]);
  const [mobileOpen, setMobileOpen] = useState(false);
  const mobile = useRef<HTMLDialogElement>(null);
  const main = useRef<HTMLElement>(null);
  const previousHref = useRef(activeHref);
  const drawerId = useId();
  const titleId = useId();
  const desktopId = useId();
  const active = activeShellItem(groups, activeHref);

  useEffect(() => {
    const query = window.matchMedia("(min-width: 768px)");
    const onResize = () => {
      if (query.matches) setMobileOpen(false);
    };
    query.addEventListener("change", onResize);
    return () => query.removeEventListener("change", onResize);
  }, []);

  useEffect(() => {
    const dialog = mobile.current;
    if (!dialog) return;
    if (mobileOpen && !dialog.open) dialog.showModal();
    else if (!mobileOpen && dialog.open) dialog.close();
  }, [mobileOpen]);

  useEffect(() => {
    if (previousHref.current !== activeHref) {
      previousHref.current = activeHref;
      main.current?.focus();
    }
  }, [activeHref]);

  const toggleGroup = (id: string) =>
    setClosed((current) =>
      current.includes(id)
        ? current.filter((value) => value !== id)
        : [...current, id],
    );
  const menu = {
    groups,
    activeHref,
    closed,
    onToggle: toggleGroup,
    onNavigate: () => setMobileOpen(false),
    renderLink,
  };

  return (
    <div className="erp-shell" data-compact={compact}>
      <a className="erp-shell-skip" href="#erp-shell-content">
        본문으로 이동
      </a>
      <header className="erp-shell-header">
        <button
          type="button"
          className="erp-shell-icon erp-shell-mobile-trigger"
          aria-label="메뉴 열기"
          aria-expanded={mobileOpen}
          aria-controls={drawerId}
          onClick={() => setMobileOpen(true)}
        >
          <ShellIcon name="menu" />
        </button>
        <span className="erp-shell-brand">erp.</span>
        <span className="erp-shell-workspace">{workspaceName}</span>
        {active && <span className="erp-shell-location">{active.label}</span>}
      </header>
      <aside id={desktopId} className="erp-shell-sidebar">
        <MenuGroups {...menu} compact={compact} />
        <button
          type="button"
          className="erp-shell-collapse"
          aria-label={compact ? "사이드바 펼치기" : "사이드바 접기"}
          aria-expanded={!compact}
          aria-controls={desktopId}
          title={compact ? "사이드바 펼치기" : undefined}
          onClick={() => setCompact((current) => !current)}
        >
          <ShellIcon name={compact ? "expand" : "collapse"} />
          {!compact && <span>메뉴 접기</span>}
        </button>
      </aside>
      <dialog
        ref={mobile}
        id={drawerId}
        className="erp-shell-drawer"
        aria-labelledby={titleId}
        onCancel={(event) => {
          event.preventDefault();
          setMobileOpen(false);
        }}
        onClose={() => setMobileOpen(false)}
        onClick={(event) => {
          if (event.target === event.currentTarget) setMobileOpen(false);
        }}
      >
        <div className="erp-shell-drawer-inner">
          <div className="erp-shell-drawer-header">
            <span id={titleId}>메뉴</span>
            <button
              type="button"
              className="erp-shell-icon"
              aria-label="메뉴 닫기"
              onClick={() => setMobileOpen(false)}
            >
              <ShellIcon name="close" />
            </button>
          </div>
          <MenuGroups {...menu} compact={false} />
        </div>
      </dialog>
      <main
        ref={main}
        id="erp-shell-content"
        tabIndex={-1}
        className="erp-shell-content"
      >
        {children}
      </main>
    </div>
  );
}
