import { readdirSync, readFileSync, existsSync } from "node:fs";
import { join } from "node:path";

const root = new URL("../skills/", import.meta.url).pathname;
let failed = false;
for (const entry of readdirSync(root, { withFileTypes: true })) {
  if (!entry.isDirectory()) continue;
  const file = join(root, entry.name, "SKILL.md");
  if (!existsSync(file)) { console.error(`Missing SKILL.md in skills/${entry.name}`); failed = true; continue; }
  const text = readFileSync(file, "utf8");
  if (!/^---\n[\s\S]*?^name:\s*\S+/m.test(text)) { console.error(`skills/${entry.name}: frontmatter needs a name`); failed = true; }
  if (!/^description:\s*\S+/m.test(text)) { console.error(`skills/${entry.name}: frontmatter needs a description`); failed = true; }
}
if (failed) process.exit(1);
console.log("All skills valid.");
