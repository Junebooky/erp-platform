"use client";

import { useActionState, useEffect, useState } from "react";
import Link from "next/link";
import { Button, Input } from "@erp/ui-components";
import { finishLink, login, requestRecovery } from "./actions";

type Props = {
  mode: "login" | "recovery" | "link";
  token?: string;
  type?: "invite" | "recovery";
};

export function AuthForm({ mode, token, type }: Props) {
  const [shown, setShown] = useState(false);
  const action =
    mode === "login"
      ? login
      : mode === "recovery"
        ? requestRecovery
        : finishLink;
  const [state, submit, pending] = useActionState(action, {});
  useEffect(() => {
    if (state.signedIn) window.location.replace("/auth/account");
  }, [state.signedIn]);
  const password = mode !== "recovery";
  return (
    <form action={submit} className="space-y-4">
      {mode !== "link" && (
        <Input
          name="email"
          label="이메일"
          type="email"
          autoComplete="email"
          required
          maxLength={254}
        />
      )}
      {mode === "link" && (
        <>
          <input type="hidden" name="token_hash" value={token} />
          <input type="hidden" name="type" value={type} />
        </>
      )}
      {password && (
        <>
          <Input
            name="password"
            label={mode === "link" ? "새 비밀번호" : "비밀번호"}
            type={shown ? "text" : "password"}
            autoComplete={mode === "link" ? "new-password" : "current-password"}
            required
            minLength={mode === "link" ? 12 : undefined}
            maxLength={mode === "link" ? 72 : 256}
            description={
              mode === "link" ? "12자 이상으로 설정해 주세요." : undefined
            }
          />
          <Button
            variant="text"
            aria-pressed={shown}
            onClick={() => setShown((value) => !value)}
          >
            {shown ? "비밀번호 숨기기" : "비밀번호 보기"}
          </Button>
        </>
      )}
      {mode === "link" && (
        <Input
          name="confirmation"
          label="비밀번호 확인"
          type={shown ? "text" : "password"}
          autoComplete="new-password"
          required
          minLength={12}
          maxLength={72}
        />
      )}
      {state.error && (
        <p role="alert" className="text-[var(--erp-error)]">
          {state.error}
        </p>
      )}
      {state.message && <p role="status">{state.message}</p>}
      <Button
        type="submit"
        className="w-full"
        loading={pending || Boolean(state.signedIn)}
      >
        {mode === "login"
          ? "로그인"
          : mode === "recovery"
            ? "재설정 안내 받기"
            : "비밀번호 설정하기"}
      </Button>
      <Link
        className="block text-center font-medium text-erp-primary underline-offset-4 hover:underline"
        href={mode === "login" ? "/auth/recovery" : "/auth/login"}
      >
        {mode === "login" ? "비밀번호를 잊으셨나요?" : "로그인으로 돌아가기"}
      </Link>
    </form>
  );
}
