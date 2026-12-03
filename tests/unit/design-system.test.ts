import { readFileSync } from "node:fs";
import { expect, it } from "vitest";
import { designTokens } from "../../packages/design-system/src/index";

function luminance(hex: string) {
  const channels = hex
    .match(/[a-f0-9]{2}/gi)!
    .map((v) => parseInt(v, 16) / 255)
    .map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
  return channels[0] * 0.2126 + channels[1] * 0.7152 + channels[2] * 0.0722;
}
function ratio(a: string, b: string) {
  const values = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (values[0] + 0.05) / (values[1] + 0.05);
}
it("matches the approved design contract", () => {
  const css = readFileSync(
    new URL("../../packages/design-system/src/tokens.css", import.meta.url),
    "utf8",
  );
  expect(css.toLowerCase()).toContain(
    "--erp-primary: " + designTokens.primary.toLowerCase(),
  );
  expect(css).toContain("--erp-radius: " + designTokens.radius);
  expect(css).toContain("--erp-text-size: " + designTokens.textSize);
  expect(css).toContain("--erp-detail-width: " + designTokens.detailWidth);
  expect(css).toContain("prefers-reduced-motion");
});
it("keeps primary and semantic text at WCAG AA contrast on white", () => {
  for (const color of ["16766B", "18232B", "64748B", "A16207", "B42318"])
    expect(ratio(color, "FFFFFF")).toBeGreaterThanOrEqual(4.5);
  expect(ratio("7C8996", "FFFFFF")).toBeGreaterThanOrEqual(3);
});

it("checks actual text tokens on every normal and selected surface", () => {
  const css = readFileSync(
    new URL("../../packages/design-system/src/tokens.css", import.meta.url),
    "utf8",
  );
  const token = (name: string) =>
    css.match(new RegExp("--erp-" + name + ": #([a-f0-9]{6});", "i"))![1];
  for (const text of [
    "primary",
    "text",
    "secondary",
    "placeholder",
    "warning",
    "error",
  ]) {
    for (const surface of ["surface", "background", "primary-selected"]) {
      expect(
        ratio(token(text), token(surface)),
        text + " / " + surface,
      ).toBeGreaterThanOrEqual(4.5);
    }
  }
});
