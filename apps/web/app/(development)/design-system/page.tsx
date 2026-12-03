import { notFound } from "next/navigation";
import { DesignPreview } from "./design-preview";

export const dynamic = "force-dynamic";

export default function DesignSystemPage() {
  if (
    process.env.NODE_ENV === "production" &&
    process.env.ERP_UI_PREVIEW !== "1"
  ) {
    notFound();
  }
  return <DesignPreview />;
}
