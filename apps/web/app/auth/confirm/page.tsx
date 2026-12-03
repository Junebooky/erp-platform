import Link from "next/link";
import { validLink } from "../../../lib/auth/config";
import { AuthForm } from "../auth-form";

export default async function ConfirmPage({
  searchParams,
}: {
  searchParams: Promise<{ token_hash?: string; type?: string }>;
}) {
  const params = await searchParams;
  const token = typeof params.token_hash === "string" ? params.token_hash : "";
  const type = typeof params.type === "string" ? params.type : "";
  if (!validLink(type, token))
    return (
      <>
        <h1 className="text-2xl font-semibold">링크를 확인해 주세요</h1>
        <p>유효하지 않은 링크예요. 새 링크를 받아 주세요.</p>
        <Link href="/auth/login" className="text-erp-primary">
          로그인으로 돌아가기
        </Link>
      </>
    );
  return (
    <>
      <header className="space-y-1">
        <h1 className="text-2xl font-semibold">
          {type === "invite" ? "계정 활성화" : "새 비밀번호 설정"}
        </h1>
        <p className="text-erp-secondary">새 비밀번호를 입력해 주세요.</p>
      </header>
      <AuthForm mode="link" token={token} type={type} />
    </>
  );
}
