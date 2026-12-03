import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import { authCookieName, authCookieOptions, localAuthConfig } from "./config";

export async function authClient(writable = false) {
  const config = localAuthConfig();
  if (!config) throw new Error("Local auth is disabled");
  const store = await cookies();
  return createServerClient(config.url, config.key, {
    cookieOptions: authCookieOptions,
    cookies: {
      getAll: () => store.getAll(),
      setAll: (values) => {
        if (writable)
          for (const { name, value, options } of values)
            store.set(name, value, options);
      },
    },
  });
}

export async function verifiedUser() {
  try {
    // Online Auth server verification, never authorize using an unverified cookie.
    const client = await authClient();
    const { data, error } = await client.auth.getUser();
    return !error &&
      data.user &&
      !data.user.is_anonymous &&
      data.user.email_confirmed_at
      ? data.user
      : null;
  } catch {
    return null;
  }
}

export async function clearLocalAuthCookies() {
  const store = await cookies();
  for (const { name } of store.getAll()) {
    if (
      name === authCookieName ||
      name.startsWith(authCookieName + ".") ||
      name === authCookieName + "-code-verifier"
    ) {
      store.delete(name);
    }
  }
}
