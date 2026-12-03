import type { ReactNode } from "react";
import { notFound } from "next/navigation";
import { ShellPreview } from "./shell-preview";

export const dynamic = "force-dynamic";

export default function ShellPreviewLayout({
  children,
}: {
  children: ReactNode;
}) {
  if (
    process.env.NODE_ENV === "production" &&
    process.env.ERP_UI_PREVIEW !== "1"
  ) {
    notFound();
  }
  return <ShellPreview>{children}</ShellPreview>;
}
