import Link from "next/link";
import { notFound } from "next/navigation";
import { TablePreview } from "../table-preview";
import { DesignPreview } from "../../design-system/design-preview";

export default async function ShellPreviewPage({
  params,
}: {
  params: Promise<{ section?: string[] }>;
}) {
  const { section = [] } = await params;
  if (section.length > 1) notFound();
  if (section[0] === "views") return <TablePreview multiView />;
  if (section[0] === "table") return <TablePreview />;
  if (section[0] === "components") return <DesignPreview embedded />;
  if (section[0] === "tokens") {
    return (
      <div className="max-w-[760px] space-y-4">
        <h1 className="text-[1.375rem] font-semibold">디자인 규격</h1>
        <div className="grid gap-3 sm:grid-cols-2">
          {[
            ["포인트 컬러", "var(--erp-primary)", "#16766B"],
            ["선택 상태", "var(--erp-primary-selected)", "#E8F3F1"],
            ["배경", "var(--erp-background)", "#F5F6F8"],
            ["콘텐츠", "var(--erp-surface)", "#FFFFFF"],
          ].map(([label, color, value]) => (
            <div
              key={label}
              className="rounded-erp border border-erp-border bg-erp-surface p-3"
            >
              <div
                className="mb-2 h-12 rounded-erp border border-erp-border"
                style={{ background: color }}
              />
              <p className="font-semibold">{label}</p>
              <p className="text-erp-secondary">{value}</p>
            </div>
          ))}
        </div>
        <p className="text-erp-secondary">
          Pretendard · Compact · 기본 12px · 모서리 10px
        </p>
      </div>
    );
  }
  if (section.length) notFound();
  return (
    <div className="max-w-[760px] space-y-4">
      <h1 className="text-[1.375rem] font-semibold">화면 구성 미리보기</h1>
      <p className="text-erp-secondary">
        왼쪽 메뉴에서 디자인 규격과 기본 컴포넌트를 확인해 보세요.
      </p>
      <div className="rounded-erp border border-erp-border bg-erp-surface p-4">
        <h2 className="mb-2 text-base font-semibold">공통 화면</h2>
        <p>메뉴를 접거나 펼쳐서 업무 공간을 넓게 사용할 수 있어요.</p>
        <Link
          href="/shell-preview/components"
          className="erp-button erp-button--primary mt-3"
        >
          기본 컴포넌트 보기
        </Link>
      </div>
      <p className="text-erp-secondary">
        개발 검수용 화면이에요. 실제 기업 정보와 업무 데이터는 연결되지 않아요.
      </p>
    </div>
  );
}
