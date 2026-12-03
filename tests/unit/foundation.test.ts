import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const read = (path: string) =>
  readFileSync(new URL("../../" + path, import.meta.url), "utf8");

describe("foundation contracts", () => {
  it("preserves every approved architecture decision", () => {
    const register = read("docs/DECISIONS.md");
    for (let i = 1; i <= 10; i += 1) {
      expect(register).toContain("ADR-" + String(i).padStart(3, "0"));
    }
    expect(register).toContain("POLICY-UX");
    expect(register).toContain("APPROVAL-00");
  });

  it("requires UX review and keeps actual ERP features out of Phase 00", () => {
    const agents = read("AGENTS.md");
    expect(agents).toContain("DESIGN_PHILOSOPHY");
    expect(agents).toContain("UX_WRITING");
    expect(agents).toContain("UX_CHECKLIST");
    expect(read("docs/MVP_SCOPE.md")).toContain("Phase 00");
  });
});
