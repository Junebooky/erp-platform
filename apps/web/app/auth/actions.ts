"use server";

import { redirect } from "next/navigation";
import {
  localAuthConfig,
  isEmail,
  validPassword,
  validLink,
} from "../../lib/auth/config";
import { authClient, clearLocalAuthCookies } from "../../lib/auth/server";

type AuthResult = { error?: string; message?: string; signedIn?: boolean };
const field = (data: FormData, key: string) => {
  const value = data.get(key);
  return typeof value === "string" ? value : "";
};
const disabled = { error: "현재 로그인 기능을 사용할 수 없어요." };
const generic = { error: "요청을 처리하지 못했어요. 다시 시도해 주세요." };

export async function login(
  _previous: AuthResult,
  data: FormData,
): Promise<AuthResult> {
  if (!localAuthConfig()) return disabled;
  const email = field(data, "email").trim();
  const password = field(data, "password");
  if (!isEmail(email) || !password || password.length > 256)
    return { error: "이메일과 비밀번호를 확인해 주세요." };
  try {
    const client = await authClient(true);
    const result = await client.auth.signInWithPassword({ email, password });
    if (
      result.error ||
      !result.data.session ||
      !result.data.user?.email_confirmed_at ||
      result.data.user.is_anonymous
    ) {
      if (process.env.ERP_AUTH_TEST_DIAGNOSTICS === "1") {
        console.info("Local login rejection", {
          status: result.error?.status,
          code: result.error?.code,
          hasSession: Boolean(result.data.session),
          confirmed: Boolean(result.data.user?.email_confirmed_at),
          anonymous: Boolean(result.data.user?.is_anonymous),
        });
      }
      await clearLocalAuthCookies();
      return { error: "이메일 또는 비밀번호가 맞지 않아요." };
    }
  } catch {
    await clearLocalAuthCookies();
    return generic;
  }
  // Allow the browser to commit the action response cookies before navigation.
  return { signedIn: true };
}

export async function requestRecovery(
  _previous: AuthResult,
  data: FormData,
): Promise<AuthResult> {
  if (!localAuthConfig()) return disabled;
  const email = field(data, "email").trim();
  if (!isEmail(email)) return { error: "이메일 주소를 확인해 주세요." };
  try {
    const client = await authClient(true);
    await client.auth.resetPasswordForEmail(email);
  } catch {
    /* Same response regardless of account existence or provider result. */
  }
  return {
    message:
      "등록된 이메일이라면 비밀번호 재설정 안내를 받을 수 있어요. 메일함을 확인해 주세요.",
  };
}

// The email link is consumed only by an explicit form POST. No arbitrary redirect.
// Invite and recovery both set the new password during the verified-link action.
export async function finishLink(
  _previous: AuthResult,
  data: FormData,
): Promise<AuthResult> {
  if (!localAuthConfig()) return disabled;
  const token_hash = field(data, "token_hash");
  const type = field(data, "type");
  const password = field(data, "password");
  if (!validLink(type, token_hash))
    return { error: "유효하지 않은 링크예요. 새 링크를 받아 주세요." };
  if (!validPassword(password))
    return { error: "비밀번호는 12자 이상, 72바이트 이내로 입력해 주세요." };
  if (password !== field(data, "confirmation"))
    return { error: "비밀번호가 서로 달라요. 다시 확인해 주세요." };
  try {
    const client = await authClient(true);
    const verified = await client.auth.verifyOtp({ token_hash, type });
    if (
      verified.error ||
      !verified.data.session ||
      !verified.data.user?.email_confirmed_at ||
      verified.data.user.is_anonymous
    ) {
      await clearLocalAuthCookies();
      return {
        error: "링크가 만료되었거나 이미 사용됐어요. 새 링크를 받아 주세요.",
      };
    }
    const updated = await client.auth.updateUser({ password });
    const signout = await client.auth.signOut({ scope: "local" });
    await clearLocalAuthCookies();
    if (updated.error)
      return {
        error:
          "비밀번호를 설정하지 못했어요. 새 링크를 받아 다시 시도해 주세요.",
      };
    if (signout.error)
      return {
        error:
          "비밀번호는 설정했어요. 세션 종료를 확인하지 못했으니 새로 로그인해 주세요.",
      };
  } catch {
    await clearLocalAuthCookies();
    return generic;
  }
  redirect("/auth/login?notice=password");
}

export async function logout() {
  if (!localAuthConfig()) redirect("/");
  let failed = false;
  try {
    const client = await authClient(true);
    const { error } = await client.auth.signOut({ scope: "local" });
    failed = Boolean(error);
  } catch {
    failed = true;
  }
  await clearLocalAuthCookies();
  redirect(failed ? "/auth/login?notice=logout" : "/auth/login");
}
