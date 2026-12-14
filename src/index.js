import { existsSync, readFileSync, readdirSync } from "node:fs";
import { join, relative } from "node:path";

const SECRET_PATTERNS = ["*.keystore", "*.jks", "*.pem", "*.key", ".env"];

const SKIP_DIRS = new Set([".git", "node_modules", "vendor", "dist", "build", ".next"]);

function findSecretFiles(root, dir = root, found = []) {
  let entries;
  try {
    entries = readdirSync(dir, { withFileTypes: true });
  } catch {
    return found;
  }
  for (const entry of entries) {
    if (entry.isDirectory()) {
      if (!SKIP_DIRS.has(entry.name)) findSecretFiles(root, join(dir, entry.name), found);
    } else if (/\.(keystore|jks|pem|p12|pfx)$/i.test(entry.name) ||
               /^\.env(\.(?!example$|sample$|template$).+)?$/.test(entry.name)) {
      found.push(relative(root, join(dir, entry.name)));
    }
  }
  return found;
}

function hasFile(dir, names) {
  const files = readdirSync(dir).map((f) => f.toLowerCase());
  return names.some((n) => files.includes(n.toLowerCase()));
}

export function checkRepo(dir) {
  const checks = [];
  const add = (id, label, ok, hint) => checks.push({ id, label, ok, hint: ok ? "" : hint });

  add("license", "License file", hasFile(dir, ["LICENSE", "LICENSE.md", "LICENSE.txt", "COPYING"]),
    "Add a LICENSE file so people know they may use and contribute to the project.");
  add("readme", "README", hasFile(dir, ["README.md", "README.rst", "README.txt", "README"]),
    "Add a README that says what the project does and how to run it.");
  add("contributing", "Contributing guide",
    hasFile(dir, ["CONTRIBUTING.md"]) || existsSync(join(dir, ".github", "CONTRIBUTING.md")),
    "Add CONTRIBUTING.md so first-time contributors know how to send a pull request.");
  add("security", "Security policy",
    hasFile(dir, ["SECURITY.md"]) || existsSync(join(dir, ".github", "SECURITY.md")),
    "Add SECURITY.md telling people how to report vulnerabilities privately.");

  const gitignorePath = join(dir, ".gitignore");
  const gitignore = existsSync(gitignorePath) ? readFileSync(gitignorePath, "utf8") : "";
  const guarded = SECRET_PATTERNS.filter((p) => gitignore.includes(p));
  add("secret-guard", "Secrets guarded in .gitignore", guarded.length >= 3,
    `Ignore signing keys and secrets before they get committed, e.g. ${SECRET_PATTERNS.join(", ")}.`);

  const leaked = findSecretFiles(dir);
  add("no-secrets", "No secret files committed", leaked.length === 0,
    `Remove and rotate these before anything else: ${leaked.join(", ")}.`);

  const passed = checks.filter((c) => c.ok).length;
  return { checks, passed, total: checks.length, score: Math.round((passed / checks.length) * 100) };
}
