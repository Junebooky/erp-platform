import { execFileSync } from "node:child_process";
import { readFileSync, statSync } from "node:fs";

const files = execFileSync("git", ["ls-files", "-z"], {
  encoding: "utf8",
})
  .split("\0")
  .filter(Boolean);
const sensitiveName =
  /(^|\/)(?:\.env(?:\..*)?|[^/]+\.(?:pem|key|p12|pfx))$/i;
const patterns = [
  /-----BEGIN (?:[A-Z]+ )*PRIVATE KEY-----/,
  /gh[pousr]_[A-Za-z0-9]{30,}/,
  /github_pat_[A-Za-z0-9_]{30,}/,
  /(?:AKIA|ASIA)[A-Z0-9]{16}/,
  /sk-(?:proj-)?[A-Za-z0-9_-]{30,}/,
];
let findings = 0;
for (const path of files) {
  if (sensitiveName.test(path) && !path.endsWith(".env.example")) {
    console.error("Sensitive filename: " + path);
    findings++;
  }
  if (path === "scripts/check-secrets.mjs") continue;
  if (statSync(path).size > 2_000_000) {
    console.error("File requires manual security review: " + path);
    findings++;
    continue;
  }
  const content = readFileSync(path, "utf8");
  if (patterns.some((pattern) => pattern.test(content))) {
    console.error("Potential credential in: " + path);
    findings++;
  }
}
if (findings) process.exitCode = 1;
else console.log("Basic tracked-file secret check passed.");
