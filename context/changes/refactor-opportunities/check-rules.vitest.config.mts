// Used by check-rules.mjs only.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

import base from "../../../vitest.config.mts";

const here = path.dirname(fileURLToPath(import.meta.url));
const id = process.env.BROKEN_RULE;
const rules: { id: string; edits: [string, string][] }[] = JSON.parse(
  fs.readFileSync(path.join(here, "rules.json"), "utf8"),
);
const config = base as any;

// restore.ts before the split, restore.ts plus restore/*.ts after it
const data = path.resolve(here, "../../../packages/excalidraw/data");
const folder = path.join(data, "restore");
const files = [
  path.join(data, "restore.ts"),
  ...(fs.existsSync(folder)
    ? fs
        .readdirSync(folder)
        .filter((name) => name.endsWith(".ts"))
        .map((name) => path.join(folder, name))
    : []),
];
const broken = new Map<string, string>();
for (const [from, to] of rules.find((rule) => rule.id === id)?.edits ?? []) {
  const matches = files.flatMap((file) => {
    const code = broken.get(file) ?? fs.readFileSync(file, "utf8");
    return Array(code.split(from).length - 1).fill({ file, code });
  });
  if (matches.length !== 1) {
    throw new Error(`Rule ${id} matches ${matches.length} places, not 1`);
  }
  const [{ file, code }] = matches;
  broken.set(
    file,
    code.replace(from, () => to),
  );
}

export default {
  ...config,
  root: path.resolve(here, "../../.."),
  plugins: [
    ...(config.plugins ?? []),
    {
      name: "break-one-rule",
      enforce: "pre",
      transform(_code: string, file: string) {
        const code = broken.get(file.split("?")[0]);
        if (code !== undefined) {
          console.log(`BROKEN_RULE_APPLIED ${id}`);
        }
        return code;
      },
    },
  ],
};
