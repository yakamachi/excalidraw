// Proves that splitting restore.ts moved code without changing it.
//
// Usage (from the repository root):
//   node context/changes/refactor-opportunities/check-moves.cjs <base-commit>
//
// <base-commit> is the last commit before the first move. The script compares
// every top-level declaration (with its comments) in the old restore.ts with
// restore.ts plus data/restore/*.ts today. Only a leading `export` may differ.
// It also checks that each imported name still comes from the same module, and
// that restore.ts still exports the same names.
const { execFileSync } = require("node:child_process");
const fs = require("node:fs");
const path = require("node:path");

const root = process.cwd();
const ts = require(require.resolve("typescript", { paths: [root] }));

const DATA = "packages/excalidraw/data";
const ENTRY = `${DATA}/restore.ts`;
const FOLDER = `${DATA}/restore`;

const base = process.argv[2];
if (!base) {
  console.error("Usage: check-moves.cjs <base-commit>");
  process.exit(2);
}

const read = (file, text) => {
  const source = ts.createSourceFile(file, text, ts.ScriptTarget.Latest, true);
  const declarations = new Map();
  const imports = new Map();
  const exported = new Set();
  const problems = [];

  for (const node of source.statements) {
    if (ts.isImportDeclaration(node)) {
      const from = node.moduleSpecifier.text;
      const target = from.startsWith(".")
        ? path.posix.join(path.posix.dirname(file), from)
        : from;
      const named = node.importClause?.namedBindings;
      if (!named || !ts.isNamedImports(named) || node.importClause.name) {
        problems.push(`${file}: unexpected kind of import from "${from}"`);
        continue;
      }
      for (const item of named.elements) {
        imports.set(
          item.name.text,
          `${target}#${(item.propertyName ?? item.name).text}`,
        );
      }
      continue;
    }
    // re-exports are how the entry file keeps its old names
    if (ts.isExportDeclaration(node)) {
      const from = node.moduleSpecifier?.text ?? "";
      if (
        file !== ENTRY ||
        !from.startsWith("./restore/") ||
        !node.exportClause ||
        !ts.isNamedExports(node.exportClause)
      ) {
        problems.push(`${file}: unexpected export: ${node.getText()}`);
        continue;
      }
      for (const item of node.exportClause.elements) {
        if (item.propertyName) {
          problems.push(`${file}: renamed export: ${item.getText()}`);
        }
        exported.add(item.name.text);
      }
      continue;
    }
    const name = ts.isVariableStatement(node)
      ? node.declarationList.declarations.map((d) => d.name.getText()).join()
      : node.name?.text;
    if (!name) {
      problems.push(`${file}: unexpected top-level code: ${node.getText()}`);
      continue;
    }
    if (node.modifiers?.some((m) => m.kind === ts.SyntaxKind.ExportKeyword)) {
      exported.add(name);
    }
    const comments = source.text.slice(node.getFullStart(), node.getStart());
    const code = node.getText().replace(/^export /, "");
    declarations.set(name, `${comments.trim()}\n${code}`);
  }
  return { declarations, imports, exported, problems };
};

const before = read(
  ENTRY,
  execFileSync("git", ["show", `${base}:${ENTRY}`], { encoding: "utf8" }),
);

const files = [
  ENTRY,
  ...(fs.existsSync(FOLDER)
    ? fs
        .readdirSync(FOLDER)
        .filter((name) => name.endsWith(".ts"))
        .map((name) => `${FOLDER}/${name}`)
    : []),
];

const problems = [...before.problems];
const seen = new Map();
for (const file of files) {
  const after = read(file, fs.readFileSync(file, "utf8"));
  problems.push(...after.problems);
  if (file === ENTRY) {
    for (const name of before.exported) {
      if (!after.exported.has(name)) {
        problems.push(`${name}: no longer exported from ${file}`);
      }
    }
    for (const name of after.exported) {
      if (!before.exported.has(name)) {
        problems.push(`${name}: new export from ${file}`);
      }
    }
  }
  for (const [name, text] of after.declarations) {
    if (seen.has(name)) {
      problems.push(`${name}: declared in both ${seen.get(name)} and ${file}`);
    }
    seen.set(name, file);
    if (!before.declarations.has(name)) {
      problems.push(`${name}: new in ${file}`);
    } else if (before.declarations.get(name) !== text) {
      problems.push(`${name}: changed in ${file}`);
    }
  }
  for (const [name, origin] of after.imports) {
    // names that used to live in the same file are now imported
    if (before.declarations.has(name)) {
      if (!origin.startsWith(`${FOLDER}/`) || !origin.endsWith(`#${name}`)) {
        problems.push(`${name}: imported from ${origin} in ${file}`);
      }
    } else if (before.imports.get(name) !== origin) {
      problems.push(`${name}: import changed to ${origin} in ${file}`);
    }
  }
}
for (const name of before.declarations.keys()) {
  if (!seen.has(name)) {
    problems.push(`${name}: missing`);
  }
}

if (problems.length) {
  console.error(problems.join("\n"));
  process.exit(1);
}
console.log(
  `OK: ${seen.size} declarations in ${files.length} file(s), all identical to ${base}`,
);
