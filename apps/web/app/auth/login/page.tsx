import { AuthForm } from "../auth-form";

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ notice?: string }>;
}) {
  const { notice } = await searchParams;
  return (
    <>
      <header className="space-y-1">
        <h1 className="text-2xl font-semibold">반가워요</h1>
        <p className="text-erp-secondary">이메일로 로그인해 주세요.</p>
      </header>
      {notice === "password" && (
        <p role="status">
          비밀번호를 설정했어요. 새 비밀번호로 로그인해 주세요.
        </p>
      )}
      {notice === "logout" && (
        <p role="alert">
          이 브라우저의 로그인 정보는 지웠어요. 서버 세션 종료는 확인하지
          못했어요.
        </p>
      )}
      <AuthForm mode="login" />
    </>
  );
}
