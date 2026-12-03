import { expect, it } from "vitest";
import {
  localAuthConfig,
  validLink,
  validPassword,
  isEmail,
} from "../../apps/web/lib/auth/config";

it("fails closed outside explicitly configured loopback auth", () => {
  const local = {
    ERP_AUTH_LOCAL: "1",
    ERP_AUTH_URL: "http://127.0.0.1:54321",
    ERP_AUTH_PUBLIC_KEY: "fixture",
  };
  expect(localAuthConfig(local)?.url).toBe(local.ERP_AUTH_URL);
  expect(localAuthConfig({ ...local, ERP_AUTH_LOCAL: "0" })).toBeNull();
  expect(
    localAuthConfig({ ...local, ERP_AUTH_URL: "https://example.invalid" }),
  ).toBeNull();
  expect(localAuthConfig({ ...local, ERP_AUTH_PUBLIC_KEY: "" })).toBeNull();
});
it("accepts only invite/recovery tokens and bounded passwords", () => {
  const token = "a".repeat(64);
  expect(validLink("invite", token)).toBe(true);
  expect(validLink("recovery", token)).toBe(true);
  expect(validLink("signup", token)).toBe(false);
  expect(validLink("recovery", "https://example.invalid")).toBe(false);
  expect(validPassword("short")).toBe(false);
  expect(validPassword("가".repeat(25))).toBe(false);
  expect(validPassword("fixture-pass-123")).toBe(true);
  expect(isEmail("fixture@example.com")).toBe(true);
  expect(isEmail("not-email")).toBe(false);
});
