import { expect, test, type Page } from "@playwright/test";

const base = "http://127.0.0.1:54321";
const mail = "http://127.0.0.1:54324";
const publicKey = process.env.ERP_AUTH_PUBLIC_KEY!;
const adminKey = process.env.ERP_AUTH_TEST_ADMIN_KEY!;
const first = "Fixture-pass-1234";
const second = "Fixture-pass-5678";
const email = "invite-fixture@example.com";

async function authRequest(path: string, body: object, admin = false) {
  const key = admin ? adminKey : publicKey;
  return fetch(base + "/auth/v1/" + path, {
    method: "POST",
    headers: {
      apikey: key,
      Authorization: "Bearer " + key,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(body),
  });
}
async function emailLink(subject: string) {
  let link = "";
  await expect
    .poll(
      async () => {
        const list = (await fetch(mail + "/api/v1/messages").then((r) =>
          r.json(),
        )) as {
          messages: {
            ID: string;
            Subject: string;
            To: { Address: string }[];
          }[];
        };
        const row = list.messages.find(
          (m) =>
            m.Subject === subject && m.To.some((to) => to.Address === email),
        );
        if (!row) return false;
        const message = (await fetch(
          mail + "/api/v1/message/" + encodeURIComponent(row.ID),
        ).then((r) => r.json())) as { HTML: string };
        const match = message.HTML.match(
          /href="([^"]+\/auth\/confirm\?[^"]+)"/,
        );
        if (!match) return false;
        link = match[1].replaceAll("&amp;", "&");
        const url = new URL(link);
        return (
          url.origin === "http://127.0.0.1:3000" &&
          url.pathname === "/auth/confirm"
        );
      },
      { timeout: 30000 },
    )
    .toBe(true);
  return link;
}
async function enterPassword(page: Page, password: string) {
  await page.getByLabel("새 비밀번호", { exact: false }).fill(password);
  await page.getByLabel("비밀번호 확인", { exact: false }).fill(password);
  await page.getByRole("button", { name: "비밀번호 설정하기" }).click();
}
async function signIn(page: Page, password: string) {
  await page.goto("/auth/login");
  await page.getByRole("textbox", { name: "이메일" }).fill(email);
  await page.locator('input[name="password"]').fill(password);
  await page.getByRole("button", { name: "로그인", exact: true }).click();
}

async function verifyProviderPassword(password: string) {
  const response = await authRequest("token?grant_type=password", {
    email,
    password,
  });
  const result = (await response.json()) as {
    access_token?: string;
    error_code?: string;
    user?: { email_confirmed_at?: string; is_anonymous?: boolean };
  };
  const confirmed = Boolean(result.user?.email_confirmed_at);
  const verified =
    response.ok &&
    Boolean(result.access_token) &&
    confirmed &&
    !result.user?.is_anonymous;
  if (result.access_token) {
    await fetch(base + "/auth/v1/logout?scope=local", {
      method: "POST",
      headers: {
        apikey: publicKey,
        Authorization: "Bearer " + result.access_token,
      },
    });
  }
  const code = result.error_code ?? "none";
  expect(
    verified,
    `Local provider password check: HTTP ${response.status}, code ${code}, confirmed ${confirmed}`,
  ).toBe(true);
}

async function expectSignedIn(page: Page) {
  try {
    await expect(page).toHaveURL(/\/auth\/account$/, { timeout: 10000 });
    await expect(
      page.getByRole("heading", { name: "로그인했어요" }),
    ).toBeVisible();
  } catch {
    // Only fixed diagnostic flags; never print email links, passwords or tokens.
    const cookies = await page.context().cookies();
    const diagnostic = {
      path: new URL(page.url()).pathname,
      cookieCount: cookies.filter((c) => c.name.startsWith("erp-local-auth"))
        .length,
      credentialError: await page
        .getByText("이메일 또는 비밀번호가 맞지 않아요.", { exact: true })
        .isVisible(),
      genericError: await page
        .getByText("요청을 처리하지 못했어요. 다시 시도해 주세요.", {
          exact: true,
        })
        .isVisible(),
    };
    throw new Error("Login verification failed: " + JSON.stringify(diagnostic));
  }
}

test("protected route denies unauthenticated and forged cookies; signup disabled", async ({
  page,
  context,
}) => {
  await page.goto("/auth/account");
  await expect(page).toHaveURL(/\/auth\/login$/);
  await context.addCookies([
    {
      name: "erp-local-auth",
      value: "forged",
      url: "http://127.0.0.1:3000",
      httpOnly: true,
    },
  ]);
  await page.goto("/auth/account");
  await expect(page).toHaveURL(/\/auth\/login$/);
  const result = await authRequest("signup", {
    email: "uninvited@example.com",
    password: first,
  });
  expect(result.ok).toBe(false);
  const denial = (await result.json()) as { error_code?: string };
  expect(denial.error_code).toBe("signup_disabled");
});

test("real invite, confirmation, login, recovery and logout using local Auth and Mailpit", async ({
  page,
  context,
}) => {
  const response = await authRequest("invite", { email }, true);
  expect(response.ok, "local admin fixture invitation succeeds").toBe(true);
  const invite = await emailLink("ERP Platform 계정 초대");
  // Merely visiting the link must not consume it.
  await page.goto(invite);
  await expect(
    page.getByRole("heading", { name: "계정 활성화" }),
  ).toBeVisible();
  await page.reload();
  await enterPassword(page, first);
  await expect(page).toHaveURL(/\/auth\/login\?notice=password$/);
  await verifyProviderPassword(first);
  await signIn(page, "wrong-password");
  await expect(
    page
      .getByRole("alert")
      .filter({ hasText: "이메일 또는 비밀번호가 맞지 않아요." }),
  ).toBeVisible();
  await signIn(page, first);
  await expectSignedIn(page);
  await expect(
    page.getByText("아직 업무 공간에 접근할 수 없어요.", { exact: false }),
  ).toBeVisible();
  const cookies = (await context.cookies()).filter((c) =>
    c.name.startsWith("erp-local-auth"),
  );
  expect(cookies.length).toBeGreaterThan(0);
  expect(cookies.every((c) => c.httpOnly && c.sameSite === "Lax")).toBe(true);
  await page.reload();
  await expect(
    page.getByRole("heading", { name: "로그인했어요" }),
  ).toBeVisible();
  await page.getByRole("button", { name: "로그아웃" }).click();
  await expect(page).toHaveURL(/\/auth\/login$/);
  await page.goto("/auth/account");
  await expect(page).toHaveURL(/\/auth\/login$/);
  await page.goto("/auth/recovery");
  await page.getByRole("textbox", { name: "이메일" }).fill(email);
  await page.getByRole("button", { name: "재설정 안내 받기" }).click();
  await expect(page.getByRole("status")).toContainText(
    "메일함을 확인해 주세요.",
  );
  const recovery = await emailLink("ERP Platform 비밀번호 재설정");
  await page.goto(recovery);
  await enterPassword(page, second);
  await expect(page).toHaveURL(/\/auth\/login\?notice=password$/);
  await verifyProviderPassword(second);
  await signIn(page, first);
  await expect(
    page
      .getByRole("alert")
      .filter({ hasText: "이메일 또는 비밀번호가 맞지 않아요." }),
  ).toBeVisible();
  await signIn(page, second);
  await expectSignedIn(page);
  await page.getByRole("button", { name: "로그아웃" }).click();
  await page.goto(recovery);
  await enterPassword(page, first);
  await expect(
    page
      .getByRole("alert")
      .filter({ hasText: "링크가 만료되었거나 이미 사용됐어요." }),
  ).toBeVisible();
  await page.goto("/auth/account");
  await expect(page).toHaveURL(/\/auth\/login$/);
});
