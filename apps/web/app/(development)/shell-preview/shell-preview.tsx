"use client";

import type { ReactNode } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ApplicationShell } from "@erp/ui-components";
import type { ShellGroup } from "@erp/ui-components";

const groups: readonly ShellGroup[] = [
  {
    id: "overview",
    label: "미리보기",
    items: [{ id: "home", label: "홈", href: "/shell-preview", icon: "home" }],
  },
  {
    id: "design",
    label: "디자인",
    items: [
      {
        id: "tokens",
        label: "디자인 규격",
        href: "/shell-preview/tokens",
        icon: "palette",
      },
      {
        id: "table",
        label: "공통 테이블",
        href: "/shell-preview/table",
        icon: "list",
      },
      {
        id: "views",
        label: "공통 데이터 뷰",
        href: "/shell-preview/views",
        icon: "calendar",
      },
      {
        id: "components",
        label: "기본 컴포넌트",
        href: "/shell-preview/components",
        icon: "blocks",
      },
    ],
  },
];

export function ShellPreview({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  return (
    <ApplicationShell
      workspaceName="개발용 미리보기"
      groups={groups}
      activeHref={pathname}
      renderLink={({ item, active, className, title, onClick, children }) => (
        <Link
          href={item.href}
          className={className}
          title={title}
          aria-current={active ? "page" : undefined}
          onClick={(event) => {
            if (
              !event.metaKey &&
              !event.ctrlKey &&
              !event.shiftKey &&
              !event.altKey
            )
              onClick();
          }}
        >
          {children}
        </Link>
      )}
    >
      {children}
    </ApplicationShell>
  );
}
