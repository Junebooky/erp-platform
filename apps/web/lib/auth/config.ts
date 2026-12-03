// Authentication remains explicitly local-only until an approved deployment.
export function localAuthConfig(env: NodeJS.ProcessEnv = process.env) {
  if (
    env.ERP_AUTH_LOCAL !== "1" ||
    env.ERP_AUTH_URL !== "http://127.0.0.1:54321" ||
    !env.ERP_AUTH_PUBLIC_KEY?.trim()
  )
    return null;
  return { url: env.ERP_AUTH_URL, key: env.ERP_AUTH_PUBLIC_KEY };
}
export const authCookieName = "erp-local-auth";
export const authCookieOptions = {
  name: authCookieName,
  path: "/",
  httpOnly: true,
  sameSite: "lax" as const,
  secure: false,
};
export function isEmail(value: string) {
  return value.length <= 254 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
}
export function validPassword(value: string) {
  return value.length >= 12 && new TextEncoder().encode(value).length <= 72;
}
export function validLink(
  type: string,
  token: string,
): type is "invite" | "recovery" {
  return (
    (type === "invite" || type === "recovery") &&
    /^[a-zA-Z0-9_-]{32,256}$/.test(token)
  );
}
