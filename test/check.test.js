import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { checkRepo } from "../src/index.js";

function fixture(files) {
  const dir = mkdtempSync(join(tmpdir(), "repo-ready-"));
  for (const [name, content] of Object.entries(files)) writeFileSync(join(dir, name), content);
  return dir;
}

test("a complete repo scores 100", () => {
  const dir = fixture({
    "LICENSE": "MIT", "README.md": "# x", "CONTRIBUTING.md": "hi", "SECURITY.md": "hi",
    ".gitignore": "*.keystore\n*.jks\n*.pem\n.env\n",
  });
  assert.equal(checkRepo(dir).score, 100);
});

test("a bare repo fails license and readme", () => {
  const dir = fixture({ "index.js": "" });
  const ids = checkRepo(dir).checks.filter((c) => !c.ok).map((c) => c.id);
  assert.ok(ids.includes("license") && ids.includes("readme"));
});

test("a committed keystore is flagged", () => {
  const dir = fixture({ "app.keystore": "secret" });
  const check = checkRepo(dir).checks.find((c) => c.id === "no-secrets");
  assert.equal(check.ok, false);
});

test("a nested keystore and .env.local are flagged, .env.example is not", () => {
  const dir = fixture({ ".env.example": "KEY=" });
  mkdirSync(join(dir, "android", "app"), { recursive: true });
  writeFileSync(join(dir, "android", "app", "release.keystore"), "secret");
  writeFileSync(join(dir, ".env.local"), "KEY=real");
  const check = checkRepo(dir).checks.find((c) => c.id === "no-secrets");
  assert.equal(check.ok, false);
  assert.match(check.hint, /android\/app\/release\.keystore/);
  assert.match(check.hint, /\.env\.local/);
  assert.doesNotMatch(check.hint, /\.env\.example/);
});
