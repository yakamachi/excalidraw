// Breaks the rules in rules.json one at a time and reports which ones no test
// notices. A rule counts as noticed only when a test whose name contains the
// rule's text fails. The code on disk is not changed: the edits are applied in
// memory. Works before and after restore.ts is split into restore/*.ts.
//
// Usage (from the repository root):
//   node context/changes/refactor-opportunities/check-rules.mjs [phase]
import { spawn } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, "../../..");
const phase = Number(process.argv[2]) || null;
const rules = JSON.parse(
  fs.readFileSync(path.join(here, "rules.json"), "utf8"),
).filter((rule) => !rule.unreachable && (!phase || rule.phase === phase));
const tests = ["packages/excalidraw/tests/data/restore"];

const reports = fs.mkdtempSync(path.join(os.tmpdir(), "check-rules-"));
process.on("exit", () => fs.rmSync(reports, { recursive: true, force: true }));

const run = (id) =>
  new Promise((resolve) => {
    let output = "";
    const report = path.join(reports, `${id || "clean"}.json`);
    const child = spawn(
      process.execPath,
      [
        path.join(root, "node_modules/vitest/vitest.mjs"),
        "run",
        "--config",
        path.join(here, "check-rules.vitest.config.mts"),
        "--reporter=json",
        `--outputFile=${report}`,
        ...tests,
      ],
      { cwd: root, env: { ...process.env, BROKEN_RULE: id } },
    );
    child.stdout.on("data", (data) => (output += data));
    child.stderr.on("data", (data) => (output += data));
    child.on("close", (code) => {
      const failed = fs.existsSync(report)
        ? JSON.parse(fs.readFileSync(report, "utf8")).testResults.flatMap(
            (file) =>
              file.assertionResults
                .filter((test) => test.status === "failed")
                .map((test) => test.fullName),
          )
        : [];
      resolve({ code, output, failed });
    });
  });

const clean = await run("");
if (clean.code !== 0) {
  console.error("The tests must pass before rules are broken.\n", clean.output);
  process.exit(2);
}

const unnoticed = [];
const unnamed = [];
const invalid = [];
const queue = [...rules];
const worker = async () => {
  for (let rule = queue.shift(); rule; rule = queue.shift()) {
    const { code, output, failed } = await run(rule.id);
    if (!output.includes(`BROKEN_RULE_APPLIED ${rule.id}\n`)) {
      invalid.push(rule);
    } else if (code === 0) {
      unnoticed.push(rule);
    } else if (!failed.length) {
      // the run crashed, so no test noticed anything
      invalid.push(rule);
    } else if (!failed.some((name) => name.includes(rule.rule))) {
      unnamed.push(rule);
    }
  }
};
await Promise.all(
  Array.from(
    { length: Math.max(1, Math.min(8, os.cpus().length >> 1)) },
    worker,
  ),
);

for (const rule of invalid) {
  console.log(`COULD NOT CHECK ${rule.id}: ${rule.rule}`);
}
for (const rule of unnoticed) {
  console.log(`UNNOTICED ${rule.id}: ${rule.rule}`);
}
for (const rule of unnamed) {
  console.log(`NOTICED ONLY BY OTHER TESTS ${rule.id}: ${rule.rule}`);
}
const missed = unnoticed.length + unnamed.length + invalid.length;
console.log(
  `${rules.length - missed} of ${
    rules.length
  } broken rules noticed by their own test`,
);
process.exit(missed ? 1 : 0);
