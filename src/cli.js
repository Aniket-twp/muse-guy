#!/usr/bin/env node
import { checkRepo } from "./index.js";

const args = process.argv.slice(2);
if (args.includes("--help") || args.includes("-h")) {
  console.log("Usage: repo-ready [directory] [--json]\n\nChecks a repository for contributor basics and committed secrets.\nExits 0 when every check passes, 1 otherwise, so it can gate CI.");
  process.exit(0);
}
const json = args.includes("--json");
const dir = args.find((a) => !a.startsWith("-")) || ".";
const result = checkRepo(dir);
if (json) {
  console.log(JSON.stringify(result, null, 2));
} else {
  for (const c of result.checks) {
    console.log(`${c.ok ? "PASS" : "FAIL"}  ${c.label}${c.ok ? "" : `\n      ${c.hint}`}`);
  }
  console.log(`\n${result.passed}/${result.total} checks passed. Repo readiness score: ${result.score}/100`);
}
process.exit(result.passed === result.total ? 0 : 1);
