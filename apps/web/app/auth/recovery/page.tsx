import { AuthForm } from "../auth-form";

export default function RecoveryPage() {
  return (
    <>
      <header className="space-y-1">
        <h1 className="text-2xl font-semibold">비밀번호 재설정</h1>
        <p className="text-erp-secondary">
          가입한 이메일 주소를 입력해 주세요.
        </p>
      </header>
      <AuthForm mode="recovery" />
    </>
  );
}
