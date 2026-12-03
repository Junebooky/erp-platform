import type { ReactNode } from "react";
import { notFound } from "next/navigation";
import { localAuthConfig } from "../../lib/auth/config";

export const dynamic = "force-dynamic";

export default function AuthLayout({ children }: { children: ReactNode }) {
  if (!localAuthConfig()) notFound();
  return (
    <main className="grid min-h-dvh place-items-center px-4 py-8">
      <section className="w-full max-w-[360px] space-y-5 rounded-erp border border-erp-border bg-erp-surface p-5 sm:p-6">
        <p className="text-xl font-bold tracking-tight text-erp-primary">
          erp.
        </p>
        {children}
        <p className="text-xs text-erp-secondary">로컬 인증 검수 환경이에요.</p>
      </section>
    </main>
  );
}
