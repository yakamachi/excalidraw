# Evidence: structure

Snapshot at 65d0ecd90. Labels: **evidence** (counted by a command), **inference** (our reading), **unknown** (not visible here). "Link" means one file importing from another at runtime. "Ca" = how many capabilities depend on this one. "Ce" = how many it depends on. Instability = Ce / (Ca + Ce); a low value means many depend on it and it depends on little.

## Graph sources

| Language | Source | Level | Confidence | Size |
| --- | --- | --- | --- | --- |
| TypeScript / TSX / JS | TypeScript 5.9.3 compiler API from `node_modules`, with the repo's own `excalidraw-source` setting | 2 | high for static imports | 859 tracked files; 203 tests and 16 generated / `.d.ts` files left out; **640 files** in the graph's file list |
| SCSS | none | - | unknown | 99 stylesheet imports dropped |

**Two graphs were built:**

| Graph | What a link points at | Runtime | Type-only | Build | Capability pairs |
| --- | --- | --: | --: | --: | --: |
| Resolved: `.work/edges-ts.csv` (used below) | the file that really declares the imported name | 3,235 | 876 | 8 | 181 |
| Plain: `.work/edges-ts-plain.csv` | the file written in the import, often a package's `index.ts` | 2,527 | 726 | 8 | 168 |

**What changes between them (evidence):**

- In the plain graph the top targets are index files: `common/src/index.ts` (270 importers), `element/src/index.ts` (111), `math/src/index.ts` (86). They hide the real target.
- Links into arrows go from 35 to 85, into text from 61 to 131, into frames from 12 to 34, into interaction from 163 to 249. **The plain graph understates the element package's capabilities by about 1.5 to 3 times.**
- Links out of foundations fall from 71 to 19, because the index files are mapped to foundations and only appear to depend on everything.
- The file cycle is the same in both (15 files).
- Internal package index files have no outgoing links in the resolved graph. The two published entries, `excalidraw/index.tsx` and `utils/src/index.ts`, keep theirs.

**Checks:**

- _Type-only split:_ compared with the imports that survive TypeScript's own compiled output. All 2,519 surviving static links were also found by the script. The only 3 differences are `export * from "./types"` lines that carry no runtime names.
- _Imports used only as types without `import type`:_ 0 found. The ESLint rule `consistent-type-imports` enforces this.
- _Unmapped files:_ 0.
- _Unresolved imports:_ 4, all in `examples/` and `dev-docs/`.

## Capability graph

Resolved, runtime links only. "Links" are file-to-file links that cross a capability border.

| Capability | Files | Ca | Ce | Instability | Links in | Links out |
| --- | --: | --: | --: | --: | --: | --: |
| foundations (bucket) | 53 | 17 | 7 | 0.29 | 994 | 19 |
| editor-ui | 178 | 14 | 16 | 0.53 | 287 | 486 |
| interaction | 45 | 16 | 15 | 0.48 | 249 | 432 |
| text | 49 | 14 | 12 | 0.46 | 131 | 158 |
| arrows | 16 | 11 | 7 | 0.39 | 85 | 112 |
| embedding-api | 19 | 13 | 12 | 0.48 | 69 | 60 |
| history | 11 | 14 | 5 | 0.26 | 67 | 34 |
| insert | 37 | 10 | 14 | 0.58 | 65 | 207 |
| persistence | 20 | 9 | 14 | 0.61 | 63 | 81 |
| shapes | 22 | 11 | 10 | 0.48 | 62 | 121 |
| viewport | 16 | 9 | 9 | 0.50 | 36 | 68 |
| frames | 3 | 8 | 7 | 0.47 | 34 | 27 |
| collaboration | 25 | 8 | 11 | 0.58 | 29 | 91 |
| rendering | 41 | 9 | 10 | 0.53 | 27 | 85 |
| app-shell | 7 | 5 | 11 | 0.69 | 23 | 59 |
| image-export | 22 | 7 | 12 | 0.63 | 17 | 124 |
| ai-diagrams | 43 | 5 | 8 | 0.62 | 11 | 85 |
| platform (bucket) | 23 | 1 | 1 | 0.50 | 1 | 1 |

**The two shared files, taken out:**

| Capability | Figure | With | Without |
| --- | --- | --: | --: |
| interaction | Ce / links out, without `components/App.tsx` | 15 / 432 | 12 / 326 |
| interaction | Ca / links in, without `App.tsx` | 16 / 249 | 16 / 248 |
| interaction | links in, also without `App.context.ts` and `appState.ts` | 249 | about 160 (Ca 15) |
| embedding-api | runtime links in / out, without `types.ts` | 69 / 60 | 69 / 60 (`types.ts` has no runtime links) |
| embedding-api | type-only links in, without `types.ts` | 146 | 1 |

- `App.tsx` explains only a quarter of interaction's outgoing links and almost none of its incoming ones. Interaction stays a centre without it.
- The three capabilities interaction stops reaching without `App.tsx` are persistence, image-export and ai-diagrams.

Mermaid: runtime links with at least 15 file links. The solid arrows are 22 pairs and carry 638 of the 1,237 links that do not touch foundations. The dotted arrows are the strongest link of capabilities that would otherwise be missing. Foundations (used by all) and platform are left out. Full graph: `.work/structure-capgraph-full.mmd`.

```mermaid
graph LR
  editor_ui[editor-ui] -->|93| interaction
  interaction -->|56| editor_ui
  insert -->|45| editor_ui
  editor_ui -->|36| text
  interaction -->|34| text
  interaction -->|32| arrows
  ai_diagrams[ai-diagrams] -->|30| editor_ui
  insert -->|28| interaction
  text -->|28| editor_ui
  image_export[image-export] -->|24| editor_ui
  collaboration -->|23| editor_ui
  interaction -->|23| history
  editor_ui -->|23| insert
  editor_ui -->|22| embedding_api[embedding-api]
  editor_ui -->|20| arrows
  interaction -->|20| shapes
  text -->|19| interaction
  app_shell[app-shell] -->|18| editor_ui
  editor_ui -->|18| viewport
  arrows -->|16| interaction
  interaction -->|15| frames
  viewport -->|15| editor_ui
  image_export -.->|13| persistence
  collaboration -.->|12| persistence
  app_shell -.->|10| persistence
  interaction -.->|10| rendering
  image_export -.->|8| rendering
```

## Blast radius per capability

"Direct" = files outside the capability that import it. "Indirect" = all files that can reach it through any chain of runtime imports. Indirect numbers of about 200 mostly say "part of, or below, the 15-file loop"; they do not rank the capabilities.

| Capability | Direct | Indirect | Strongest incoming | Strongest outgoing (without foundations) | Contracts others import (importing files) |
| --- | --: | --: | --- | --- | --- |
| interaction | 153 | 234 | editor-ui 93, insert 28, text 19 | editor-ui 56, text 34, arrows 32 | `App.context.ts` (69: `useApp`, `useEditorInterface`), `bounds.ts` (41), `selection.ts` (25), `appState.ts` (19), `collision.ts` (17) |
| text | 58 | 199 | editor-ui 36, interaction 34 | editor-ui 28, interaction 19 | `boundText.ts` (33: `getBoundTextElement` 29), `textElement.ts` (28), `textMeasurements.ts` (16), `stickyNote.ts` (16) |
| arrows | 48 | 197 | interaction 32, editor-ui 20 | interaction 16, editor-ui 12 | `binding.ts` (32: `updateBoundElements` 16), `linearElementEditor.ts` (24) |
| history | 57 | 216 | interaction 23, editor-ui 9 | interaction, text, editor-ui 3 each | `captureUpdate.ts` (49), `fractionalIndex.ts` (13) |
| shapes | 47 | 211 | interaction 20, editor-ui 10 | interaction 13, text 11 | `newElement.ts` (22), `shape.ts` (17: `ShapeCache` 10) |
| rendering | 14 | 207 | interaction 10, image-export 8 | interaction 10, text 9 | `renderEnvironment.ts` (5), `sloppy/rough.ts` (4), `renderer/helpers.ts` (3), `renderElement.ts` (3) |
| persistence | 26 | 64 | image-export 13, collaboration 12, app-shell 10, insert 10 | editor-ui 11, interaction 10 | `data/blob.ts` (12), `data/restore.ts` (7: `restoreElements` 6), `data/json.ts` (7), `data/encode.ts` (6) |
| collaboration | 14 | 76 | app-shell 9 | editor-ui 23, persistence 12 | `remoteTransforms.ts` (5), `clients.ts` (4), `reconcile.ts` (2), `encryption.ts` (2) |
| image-export | 16 | 51 | editor-ui 5, insert 4 | editor-ui 24, persistence 13, interaction 11 | `scene/export.ts` (6: `exportScene`), `actionExport.tsx` (6, mostly its open/save actions, which are really persistence) |
| embedding-api | 63 | 201 | editor-ui 22, ai-diagrams 9 | editor-ui 13, insert 6, interaction 6 | see below |

Medium capabilities, direct / indirect: editor-ui 88 / 102, insert 31 / 74, frames 31 / 206, viewport 22 / 202, app-shell 21 / 22, ai-diagrams 5 / 9.

**embedding-api needs care (evidence):**

- 67 of its 69 incoming links go to internal helper files that sit in its footprint: `editor-jotai.ts` (44), `errors.ts` (14), `reactUtils.ts` (9). They are not the public contract.
- The public contract is `packages/excalidraw/index.tsx`: **139 exported names, 106 of them usable at runtime**, declared across 13 capabilities. A change in most capabilities can therefore change the published API.
- Our own app uses 43 runtime names from it. Other users of the npm package are **unknown (external)**.

## Cycles

- **Between capabilities:** all 18 nodes form one cycle; 68 pairs depend on each other in both directions. Strongest two-way pairs: editor-ui / interaction (93 / 56), editor-ui / text (36 / 28), editor-ui / insert (23 / 45), interaction / text (34 / 19), arrows / interaction (16 / 32). _Inference:_ the business capabilities are not separate modules in this code. Part of this comes from our footprint: UI and logic of one capability are counted together.
- **Between files:** exactly **one runtime cycle, 15 files, all in `packages/element/src`**. It spans 8 groups:

| Group | Files in the loop |
| --- | --- |
| interaction | `bounds.ts`, `collision.ts`, `distance.ts`, `selection.ts` |
| arrows | `binding.ts`, `elbowArrow.ts`, `linearElementEditor.ts` |
| text | `textElement.ts`, `stickyNote.ts` |
| shapes / frames / history / viewport | `shape.ts` / `frame.ts` / `fractionalIndex.ts` / `viewport.ts` |
| foundations | `mutateElement.ts`, `utils.ts` |

- It has 59 inner links and **15 two-file loops**. Smallest real ones:
  - `binding.ts` and `elbowArrow.ts`: `updateElbowArrowPoints` one way, `getBindingGap` and others back.
  - `textElement.ts` and `linearElementEditor.ts`: `LinearElementEditor` one way, `handleBindTextResize` back.
  - `bounds.ts` and `frame.ts`; `bounds.ts` and `shape.ts`; `stickyNote.ts` and `textElement.ts`.
- Most connected inside the loop: `bounds.ts` (5 out, 10 in), `binding.ts` (8 out, 5 in), `collision.ts` (6 / 6), `linearElementEditor.ts` (7 / 5), `utils.ts` (6 / 6).
- **208 of 640 files are in the loop or can reach it.**
- **It is known and fenced in (evidence).** ESLint's `import/no-cycle` is an error, and the exception list in `.eslintrc.json` holds exactly these 15 files. A new file joining a cycle fails lint, but links among the 15 can grow without a warning.

## Broken boundaries

Intended layers (**inference** from package names and lint rules): common, math, sloppy → element → history → excalidraw logic (data, scene, renderer, fonts) → actions → components → App → published index → `excalidraw-app`.

**Package level is clean (evidence).** No runtime or type link goes from a lower package up into `packages/excalidraw`, except `packages/utils/src/index.ts`, which re-exports from it on purpose (backwards compatibility).

**Inside `packages/excalidraw`, 158 runtime links go upwards:**

| From → to | Links | Reading |
| --- | --: | --- |
| actions → components | 74 | 37 are `icons.tsx` and 14 `IconButton.tsx`. By design: an action carries its icon and its panel. Cheap |
| components → `App.context.ts` | 63 | React contexts. The file is a small 113-line holder, not `App.tsx`. By design |
| actions → `App.context.ts` / `App.selection.ts` | 4 / 7 | actions change selection through a file extracted from App |
| logic → actions | 4 | all from `wysiwyg/textWysiwyg.tsx`: the text editor knows zoom, save and style actions |
| logic → App.\* | 4 | `lasso/index.ts` → `App.selection.ts`, `ellipseArcSide.ts` → `App.cursor.ts`, 2 hooks |
| logic → components | 2 | `renderer/staticScene.ts` → `components/hyperlink/helpers.ts`; `context/tunnels.ts` → `RegionRegistry.ts` |

**Other crossings worth knowing:**

- _The app goes around the public API._ `excalidraw-app` has 90 runtime links into `packages/excalidraw`; only 13 go through `index.tsx`. The other **77 reach 35 inner files from 24 app files** (`i18n.ts` 13, `icons.tsx` 9, `data/encryption.ts` 5). The published package offers only types on those inner paths (except `fonts/google`), so host apps cannot do the same. _Inference:_ our app is not a full test of the public API.
- _Foundations are not at the bottom._ 19 links go from shared files up into business capabilities. `Scene.ts` needs groups, selection, shapes and ordering. `mutateElement.ts` needs `elbowArrow.ts` and `shape.ts`: every element change goes through arrow code.
- _History knows arrows and text._ `history/src/delta.ts` imports `binding.ts`, `linearElementEditor.ts`, `boundText.ts`, `textElement.ts` and `groups.ts`. A change in binding rules can change undo.
- _Loading old files depends on geometry._ `data/restore.ts` imports `collision.ts`, `sizeHelpers.ts` and `sortElements.ts`.

**The App object: coupling the import graph hides (evidence).** `App.tsx` has 129 runtime links out and just 1 in. Yet 31 files import it as a type, and **107 files use the App object they are handed: 1,494 member accesses**, compared with 2,433 inside `App.tsx` itself.

| Capability                      | Files using the App object | Accesses |
| ------------------------------- | -------------------------: | -------: |
| interaction (without `App.tsx`) |                         20 |      396 |
| editor-ui                       |                         32 |      291 |
| text                            |                         10 |      272 |
| insert                          |                          8 |      138 |
| shapes                          |                          9 |      135 |
| viewport                        |                          8 |      121 |
| others                          |                         20 |      141 |

- Heaviest users: `App.selectionTool.ts` (199 accesses, 28 different members), `App.text.ts` (113 / 24), `App.clipboard.ts` (96 / 24).
- Mostly `state`, `scene` and `setState`. Only 3 accesses assign a member directly.
- _Inference:_ the `App.*.ts` files split `App.tsx` by text, not by dependency. These type-only links are real coupling, so false-signal rule 9 must **not** dismiss them.

## Test risks

187 test files. 97 of them mount the whole editor directly (`<Excalidraw>` or `<ExcalidrawApp>`; a lower bound). 20 use `vi.mock`.

| Capability | Tests | Mount the full editor | Mock modules | Median files pulled in | Reading (inference) |
| --- | --: | --: | --: | --: | --- |
| interaction | 31 | 24 | 3 | 81 | integration tests; needs App state |
| arrows | 10 | 9 | 0 | 79 | almost no isolated tests; the loop comes with every import |
| history | 3 | 1 | 0 | 79 | few test files for a capability 14 others depend on; other suites may cover undo |
| frames | 1 | 1 | 0 | 79 | one test file |
| insert | 11 | 5 | 2 | 83 | browser clipboard, images, external embeds |
| viewport | 8 | 7 | 1 | 13 | integration tests |
| shapes | 17 | 8 | 0 | 13 | mixed |
| text | 13 | 5 | 0 | 6 | font metrics are pluggable (`customTextMetricsProvider`), which helps |
| collaboration | 20 | 11 | 8 | 11 | heaviest mocking: socket and Firebase clients |
| persistence | 3 | 1 | 1 | 9 | **few test files for code that can lose user data** |
| image-export | 5 | 1 | 1 | 13 | workers, wasm and canvas; real check needs a browser |
| rendering | 7 | 3 | 1 | 3 | output is pixels; visual comparison fits best |
| editor-ui | 28 | 16 | 2 | 9 | mixed |
| ai-diagrams | 8 | 1 | 1 | 8 | easy to isolate; the service is external |
| embedding-api | 5 | 4 | 0 | 1 | contract tests |

Test files are counted by the capability in `capabilities.tsv`; one file may test several. Counts are not coverage.

**State shared by the whole page** (module-level variables that tests and several editors on one page share):

- `editorJotaiStore` (one store, imported by 9 files outside its capability), `currentLang` in `i18n.ts`, the action list in `actions/register.ts`.
- `SnapCache`, `AnimationController`, `ShapeCache`, the hit-test cache in `collision.ts`, and tap/scrollbar flags in `App.tsx`.
- Whether this causes bugs with two editors on a page is **unknown**.

## Centres and thin entry points

| File | Ca (files) | Ce | Role |
| --- | --: | --: | --- |
| `common/src/utils.ts`, `common/src/constants.ts` | 163, 148 | 2, 1 | shared helpers; stable |
| `element/src/typeChecks.ts` | 113 | 4 | element type guards |
| `element/src/bounds.ts` | 61 | 18 | **load-bearing and also dependent on much**: the riskiest shape in the graph |
| `element/src/binding.ts` | 39 | 20 | same, for arrows |
| `element/src/linearElementEditor.ts` | 31 | 22 | same, for lines and arrows |
| `element/src/textElement.ts`, `frame.ts`, `collision.ts` | 35, 28, 22 | 13, 14, 19 | same, smaller |
| `history/src/captureUpdate.ts` | 53 | 0 | small stable contract: "should this change be undoable?" |
| `components/App.tsx` | 1 | 129 | the real core of the editor (11,593 lines), although only one file imports it at runtime |
| `excalidraw/index.tsx` | 2 | 56 | published entry; mostly passes names on |
| `excalidraw-app/App.tsx` | 1 | 56 | shell that wires things together |
| `excalidraw-app/index.tsx`, examples | 0 | 1-2 | thin entries |

## Mechanical signals

| Signal | Count | Why it is not a risk |
| --- | --: | --- |
| Type-only links | 876 | compile-time. With them included, file cycles grow from one of 15 to six, the largest 224 files. That is **not** a 224-file runtime cycle |
| `types.ts` | 150 type importers, 0 runtime | shared type file; a break fails the type check. Exception: the App object above |
| `components/icons.tsx` | 117 importers | icon catalog |
| `i18n.ts` | 122 importers | translation helper `t()` |
| `actions/register.ts` | 40 importers | registry, by design (rule 2) |
| `common/src/keys.ts` | 69 importers | constant table |
| Build links | 8 | Vite configs and scripts; the only "platform" to app link is a side-effect import of `sentry.ts` |
| Font and wasm assets | 230 imports | data |

## Unknowns

- **Actions run through a registry.** `register()` collects them and `ActionManager` runs them by shortcut, menu or panel. The graph shows who imports an action, not every place that triggers it.
- **Events.** 17 creation sites of `Emitter` / `AppEventBus` objects (`onChange`, pointer, history, library, fonts) and the React contexts. Who listens is not in the graph.
- **23 dynamic `import()` calls**, kept as runtime links where they point into the repo:
  - 13 to repo files: Minimap (3), font subsetting (2), `png-worker.chunk` (`tiledPng.ts`), `data/image` (`blob.ts`), `CodeMirrorEditor`, `firebaseSDK`, `qrcode.chunk`, `bug-issue-template`, the Next.js example (2).
  - 1 computed: `./locales/${code}.json` in `i18n.ts`. Not resolvable.
  - 9 external or data: Mermaid converter (2), `random-username` (2), `socket.io-client`, `pica`, `image-blob-reduce`, a canvas polyfill, the Google font `catalog.json`.
- **Workers.** Minimap, PNG tiles and font subsetting talk by messages; the message shapes are not checked here.
- **Outside contracts.** npm users of the package, the Excalidraw+ iframe export (`postMessage`), the collaboration server, Firebase, the AI backend, library and share-link backends. All set by environment variables; their consumers are not in this repo.
- **Global switches.** `window.EXCALIDRAW_THROTTLE_RENDER`, `EXCALIDRAW_ASSET_PATH`, `EXCALIDRAW_EXPORT_SOURCE`.
- **SCSS** coupling (class names, variables) has no graph.
- **Limits of the numbers.** Links are counted per file pair, not weighted by use. App-object accesses count only typed uses. Module-level state was found by a pattern and may miss cases.
- **Tool worth installing:** dependency-cruiser. It could turn the layers above into a CI rule. Not needed to trust this scan.

## Commands

All from the repo root; helpers and raw output are in `context/map/.work/`.

1. `node context/map/.work/structure-extract.cjs`: both edge files, imported names, dynamic imports, the check against compiler output.
2. `node <skill>/scripts/graph-metrics.mjs context/map/.work/edges-ts.csv --modules context/map/.work/capabilities.tsv --kind runtime --unmapped group`, also with `edges-ts-plain.csv`, without `--modules`, and with `--emit mermaid`.
3. `python3 context/map/.work/structure-analyse.py`, `structure-more.py`, `structure-mermaid.py`: matrix, reach, cycles, layers, tests. They use `cap_of` from `count.py`.
4. `node context/map/.work/structure-hidden.cjs`: App object use, module-level state, public exports.
5. `git grep` for emitters, contexts, workers, environment variables and `postMessage`.
