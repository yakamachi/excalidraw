# Evidence: history

## Scan contract

- repo_root: .
- window: 12 months ago..HEAD (effective 2026-01-02..2026-12-27)
- head: 65d0ecd90
- trend_buckets: quarter
- commits_in_window: 332; commits_counted: 322
- shallow_clone: no; forge_cli: gh, read-only, excalidraw/excalidraw
- humans_in_window: 39
- bots excluded: 7 (Excalidraw Bot); mass excluded: 3 (30a4c631a pnpm move, b9a255407 SCSS refactor, b03c3bb2c roughjs vendoring)
- agent co-authored: 16 (counted, credited to the human author)
- noise: snapshots, lockfiles, binaries, fonts, wasm wrappers, build output, data fixtures
- attribution: capabilities.tsv; literal globs and prefixes, checked to give one answer per tracked file
- co-change: commits touching more than 8 capabilities are dropped

## Activity, fix share and trend per capability

Fix share is a subject-line heuristic (fix, bug, revert, regression, broken, incident). Cross = fix commits touching more than 3 capabilities.

| cap | changes | share | commits | fix% (cross) | 2026Q1 2026Q2 2026Q3 2026Q4 |
| --- | --- | --- | --- | --- | --- |
| shape-editing | 640 | 23.4% | 158 | 42% (23) | 27 17 54 60 |
| editor-ui | 397 | 14.5% | 94 | 34% (9) | 21 7 39 27 |
| editor-core | 267 | 9.8% | 141 | 34% (21) | 30 14 55 42 |
| canvas-rendering | 220 | 8.0% | 83 | 41% (15) | 18 8 29 28 |
| shared-foundations | 190 | 6.9% | 103 | 38% (19) | 28 16 30 29 |
| ai-diagrams-charts | 163 | 6.0% | 32 | 41% (6) | 15 1 4 12 |
| text-fonts | 161 | 5.9% | 51 | 39% (7) | 11 4 16 20 |
| arrows-connectors | 157 | 5.7% | 71 | 54% (11) | 21 6 25 19 |
| image-export | 98 | 3.6% | 32 | 44% (7) | 6 5 7 14 |
| platform | 88 | 3.2% | 39 | 28% (4) | 13 8 1 17 |
| files-persistence | 78 | 2.9% | 45 | 40% (7) | 8 7 13 17 |
| collaboration | 77 | 2.8% | 21 | 24% (3) | 4 0 5 12 |
| docs | 63 | 2.3% | 46 | 17% (5) | 4 3 17 22 |
| app-shell | 53 | 1.9% | 37 | 30% (3) | 12 3 9 13 |
| embeds-links-frames | 45 | 1.6% | 24 | 58% (8) | 1 5 4 14 |
| library | 20 | 0.7% | 13 | 46% (6) | 3 1 5 4 |
| undo-history | 17 | 0.6% | 16 | 31% (3) | 6 2 4 4 |
| unmapped | 1 | 0.0% | 1 | 0% (0) | 0 1 0 0 |

## Top files in top capabilities

DELETED = moved or removed since.

- ai-diagrams-charts: TTDDialog/common.ts 10, TTDDialog/TextToDiagram.tsx 8, components/AI.tsx 7, TTDDialog/TTDDialog.tsx 7, TTDDialog/types.ts 7, tests/MermaidToExcalidraw.test.tsx 7
- embeds-links-frames: src/frame.ts 9, tests/frame.test.tsx 8 DELETED, actions/actionFrame.ts 7, src/embeddable.ts 6, tests/embeddable.test.ts 4, tests/embeddable.test.tsx 2
- editor-core: components/App.tsx 123, excalidraw/types.ts 72, excalidraw/index.tsx 35, excalidraw/appState.ts 19, tests/excalidraw.test.tsx 6, tests/crossDocument.test.tsx 5
- editor-ui: css/styles.scss 24, components/LayerUI.tsx 21, components/Actions.tsx 18, components/icons.tsx 16, CommandPalette/CommandPalette.tsx 13, main-menu/DefaultItems.tsx 13
- shape-editing: actions/actionProperties.tsx 22, actions/actionCanvas.tsx 20, tests/selection.test.tsx 17, src/collision.ts 17, actions/types.ts 14, src/types.ts 12
- collaboration: collab/Collab.tsx 9, components/UserList.tsx 6, collab/Portal.tsx 4, excalidraw/clients.ts 4, excalidraw/remoteCursors.ts 4, tests/remoteCursors.test.ts 4
- shared-foundations: locales/en.json 47, src/constants.ts 20, src/utils.ts 13, src/colors.ts 10, helpers/api.ts 9, src/curve.ts 5
- arrows-connectors: src/binding.ts 28, src/linearElementEditor.ts 22, actions/actionFinalize.tsx 17, tests/linearElementEditor.test.tsx 16 DELETED, arrows/focus.ts 8, src/elbowArrow.ts 8
- canvas-rendering: renderer/interactiveScene.ts 22, src/renderElement.ts 19, canvases/InteractiveCanvas.tsx 18, src/shape.ts 16, renderer/staticScene.ts 12, scene/types.ts 11
- image-export: scene/export.test.ts 11, scene/export.ts 10, renderer/staticSvgScene.ts 9, actions/actionExport.tsx 8, components/ImageExportDialog.tsx 7, data/index.ts 7
- docs: excalidraw/CHANGELOG.md 35, dev-docs/vercel.json 3, components/ExampleApp.tsx 3, README.md 2, excalidraw/README.md 2, api/excalidraw-element-skeleton.mdx 2
- files-persistence: data/restore.ts 25, data/restore.test.ts 14, data/blob.ts 7, data/index.ts 6, data/resave.ts 5, tests/fileDrop.test.tsx 3
- platform: excalidraw/package.json 15, setupTests.ts 5, vitest.config.mts 5, package.json 4, tsconfig.json 4, workflows/stats.yml 3
- app-shell: excalidraw-app/App.tsx 12, excalidraw-app/vite.config.mts 8, excalidraw-app/app_constants.ts 4, components/ExcalidrawPlusPromoBanner.tsx 4, components/AppMainMenu.tsx 4, excalidraw-app/index.scss 3
- text-fonts: wysiwyg/textWysiwyg.tsx 27, wysiwyg/textWysiwyg.test.tsx 23, components/App.text.ts 13, src/textElement.ts 12, actions/actionBoundText.tsx 7, actions/actionTextAutoResize.ts 6
- undo-history: tests/history.test.tsx 10, actions/actionHistory.tsx 6, components/AppStateObserver.ts 1
- library: tests/library.test.tsx 4, components/PublishLibrary.tsx 3, hooks/useLibraryItemSvg.ts 2, components/LibraryMenuItems.tsx 2, components/LibraryMenu.tsx 2, actions/actionAddToLibrary.ts 1
- unmapped: .env.test 1

## Co-change between capabilities

- editor-core + shape-editing 80 conf 0.57
- shape-editing + shared-foundations 48 conf 0.47
- editor-core + shared-foundations 46 conf 0.45
- editor-core + editor-ui 45 conf 0.48
- editor-ui + shape-editing 44 conf 0.47
- canvas-rendering + editor-core 43 conf 0.52
- canvas-rendering + shape-editing 42 conf 0.51
- arrows-connectors + shape-editing 37 conf 0.52
- arrows-connectors + editor-core 35 conf 0.49
- editor-ui + shared-foundations 33 conf 0.35
- canvas-rendering + shared-foundations 27 conf 0.33
- shape-editing + text-fonts 26 conf 0.51
- editor-core + text-fonts 23 conf 0.45
- canvas-rendering + editor-ui 22 conf 0.27
- docs + shape-editing 21 conf 0.46
- docs + editor-core 21 conf 0.46
- app-shell + shared-foundations 19 conf 0.51
- arrows-connectors + canvas-rendering 18 conf 0.25
- files-persistence + shape-editing 16 conf 0.36
- canvas-rendering + docs 16 conf 0.35
- editor-core + files-persistence 16 conf 0.36
- files-persistence + shared-foundations 16 conf 0.36
- arrows-connectors + shared-foundations 13 conf 0.18
- shared-foundations + text-fonts 13 conf 0.25
- docs + editor-ui 12 conf 0.26
- app-shell + editor-core 12 conf 0.32
- arrows-connectors + text-fonts 12 conf 0.24
- embeds-links-frames + shape-editing 12 conf 0.50

## Mechanical signals

- `locales/en.json` (47 changes) and `CHANGELOG.md` (35) follow feature work by workflow.
- Shared-foundations co-change is mostly `en.json` and `constants.ts`.

## Unknowns

- Pairs that should change together but do not are not detectable here.
