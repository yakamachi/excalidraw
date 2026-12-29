# Sources: code

- repo_root: /home/yakamachi/Projects/excalidraw
- code_scope: `.`, narrowed to the product code: `excalidraw-app/`, `firebase-project/`, `packages/excalidraw/`, `packages/element/`, `packages/common/`, `packages/history/`, `packages/utils/`
- head: e1c5e2191 (dirty: untracked only — context/archive/, context/changes/README.md, context/changes/open-drawing-analysis/, context/foundation/, context/map/, context/domain/)
- path_alias: `ed/` = `packages/excalidraw/`, `el/` = `packages/element/src/`, `app/` = `excalidraw-app/`

## Stack

- TypeScript, React 19, pnpm workspaces; esbuild for packages, Vite for the web application.
- Client-heavy: no server code in the repository. The web application talks to Firebase (Firestore and Storage), a socket.io server and HTTP backends that live elsewhere.
- Client state: React component state, jotai atoms; browser storage through localStorage and IndexedDB (`idb-keyval`).

## Layers

| layer | path patterns | notes |
| --- | --- | --- |
| entry points | `app/index.tsx`, `app/App.tsx`, `app/app_routes.ts`, `app/ExcalidrawPlusIframeExport.tsx`, `app/collab/` (socket messages), `ed/index.tsx` (public component and exports), `ed/components/App.tsx` (pointer and keyboard events), `ed/components/` imperative API | URL hash and query routes; no HTTP controllers, jobs or queues |
| application logic | `ed/actions/`, `ed/data/`, `ed/scene/`, `ed/charts/`, `ed/clipboard.ts`, `ed/lasso/`, `ed/eraser/`, `ed/wysiwyg/`, `packages/history/src/`, `app/data/`, `app/collab/`, `app/share/` | `ed/data/restore/` holds load-time repair |
| domain types | `el/types.ts`, `el/typeChecks.ts`, `el/*.ts`, `ed/types.ts`, `ed/data/types.ts`, `packages/common/src/` | no layer called "domain"; `el/` is the nearest thing |
| persistence | `firebase-project/*.rules`, `firebase-project/firestore.indexes.json`, `app/data/`, `ed/data/`, `app/app_constants.ts` | document rules and browser-storage keys; no SQL schema, no migrations directory |
| UI | `ed/components/`, `ed/actions/*.tsx`, `app/components/`, `app/share/`, `ed/locales/en.json` (source copy), `ed/appState.ts` | other `ed/locales/*.json` are translations of `en.json` |
| tests | `*.test.ts(x)` in `ed/tests/`, `ed/**`, `packages/element/tests/`, `el/__tests__/`, `packages/*/tests/`, `app/tests/` | Vitest, snapshots |

## Excluded

| path | reason |
| --- | --- |
| `context/domain/`, `context/archive/*-domain-distillation/` | this and earlier distillations |
| `packages/math/`, `packages/fractional-indexing/`, `packages/laser-pointer/`, `packages/sloppy/` | general-purpose algorithms, not product-specific |
| `examples/`, `dev-docs/src/` | integration samples and documentation site code |
| `ed/fonts/`, `ed/subset/`, `public/` | assets, font subsetting, static files |
| `scripts/`, `.github/`, `.codesandbox/`, `.husky/`, root config files | build, release and CI tooling |
| `.claude/` | agent tooling, git-ignored |
| `node_modules/`, `*.snap` | vendored and generated |
| `ed/locales/*.json` except `en.json` | translations of the same copy |
