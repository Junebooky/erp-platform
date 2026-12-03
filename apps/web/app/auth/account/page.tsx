import { redirect } from "next/navigation";
import { Button } from "@erp/ui-components";
import { verifiedUser } from "../../../lib/auth/server";
import { logout } from "../actions";

export default async function AccountPage() {
  const user = await verifiedUser();
  if (!user) redirect("/auth/login");
  return (
    <>
      <h1 className="text-2xl font-semibold">로그인했어요</h1>
      <p className="break-all">{user.email}</p>
      <p className="text-erp-secondary">
        아직 업무 공간에 접근할 수 없어요. 기업 소속과 권한 확인 기능을 준비하고
        있어요.
      </p>
      <form action={logout}>
        <Button type="submit" variant="secondary" className="w-full">
          로그아웃
        </Button>
      </form>
    </>
  );
}
