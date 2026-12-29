---
date: 2026-12-29T10:27:00+01:00
researcher: Claude Code (for the fork owner)
git_commit: 5a252cfbf0ed6dccbcce58d21977a877ebb9af92
branch: architect/repo-map
repository: excalidraw (fork)
topic: "How does image export work today, and what debt does it carry?"
tags: [research, codebase, image-export, export.ts]
status: complete
last_updated: 2026-12-29
last_updated_by: Claude Code (for the fork owner)
---

# Research: the image export flow

Code is unchanged from upstream 65d0ecd90; the branch adds only `context/`. Labels: **evidence** (seen in code, git or a test run), **inference**, **unknown**.

## Research Question

Trace image export end to end, find its test gaps and blast radius, and record its technical debt. No fixes are chosen here.

## Summary

- Canvas, PNG, JPEG and SVG exports go through `exportScene`, and all four reach one function, `configExportDimension`.
- That function mixes font loading and scene restoring with a long, otherwise pure size calculation.
- The size formula for the plain case is repeated in `getExportSize`. A test compares the two, so drift in the tested cases would be caught.
- The five export test files pass (139 passed, 1 skipped) and cover 97% of lines in `export.ts`. The gaps sit in the size calculation: `widthOrHeight` and `origin: "content"` are public options no test in those files runs.

## Feature overview

```mermaid
sequenceDiagram
  participant D as ImageExportDialog
  participant A as App.onExportImage
  participant C as exportCanvas (data/index.ts)
  participant S as exportScene (scene/export.ts)
  participant L as configExportDimension
  participant R as renderer
  D->>D: createExportPreview, getExportSize
  D->>A: type, elements, scale
  A->>C: elements, state, files
  C->>S: data, config
  S->>L: resolve fonts, scene and size
  L-->>S: layout, elements, theme
  S->>R: canvas, tiles or SVG
  R-->>C: blob or svg
  C-->>A: file saved or clipboard filled
```

1. `ImageExportDialog` (`packages/excalidraw/components/ImageExportDialog.tsx:128`) picks the elements, draws the preview and shows the size.
2. `App.onExportImage` (`packages/excalidraw/components/App.tsx:2852`) calls `exportCanvas` and turns errors into a message.
3. `exportCanvas` (`packages/excalidraw/data/index.ts:117`) maps editor state to export config, then saves or copies.
4. `exportScene` (`packages/excalidraw/scene/export.ts:1575`) switches on type. Canvas, PNG and JPEG go through `prepareCanvasExport` (`:901`), SVG through `exportToSvg` (`:1068`).
5. `configExportDimension` (`:578`) has these two callers, at `:924` and `:1104`.
6. A PNG with a side over 4096 px is drawn in tiles (`packages/excalidraw/scene/tiledPng.ts:29`).

Other callers of `exportScene`: library publishing and thumbnails, chart paste, text-to-diagram and the app's AI feature. Saving over an open image also uses `exportCanvas` (`packages/excalidraw/data/resave.ts:78`).

## Technical debt

### D1. One function, several jobs (evidence)

`configExportDimension` (`export.ts:578-895`) registers and loads fonts, restores elements and app state, resolves theme and background, prepares frames, and computes size and position. The arithmetic from about `:680` to `:872` depends only on the config, the content bounds and an optional `scale` callback, except for font loading at `:732-737` and two development warnings. It is async only because of the fonts, so size rules can only be tested through a full export.

### D2. Config mutated while it is read (evidence)

The function clones the config, then overwrites it as it goes. `padding` alone is set, clamped and later divided; `maxWidthOrHeight` and `widthOrHeight` are reduced by the padding. A reader must track which version of a value each line sees.

### D3. Size formula in two places (evidence)

`getExportSize` (`:1432`) repeats the final size arithmetic, with the comment "same arithmetic as `prepareCanvasExport` so the rounding matches". Guard: `packages/excalidraw/tests/export.test.tsx:369` compares both for scales 1, 1.5, 2 and 3 on one rectangle; the frame case there checks `getExportSize` against fixed numbers. Severity is therefore moderate.

### D4. Measuring in two places (evidence)

`measurePreview` (`:1351`) repeats the restore, prepare and measure steps of `configExportDimension`. The latter accepts the preview's results to skip the work.

### D5. Scene embedding in two places (evidence: intentional)

`exportToBlob` and `exportCanvas` both embed the scene in a PNG. A comment in `data/index.ts` says why: `exportScene` restores elements first, which alters ones it cannot render. Keep unless the reason goes away.

### D6. Large dialog component (evidence)

`ImageExportModal` (`ImageExportDialog.tsx:128`) runs about 540 lines and holds options, preview drawing, size warnings, clipboard limits and save progress.

### D7. SVG and raster round differently (evidence; intent unknown)

Raster sizes are rounded to at least 1 px (`:988-992`). SVG uses the raw numbers. This may be deliberate, since SVG allows fractions.

## Test gaps

Run on 2026-12-29: `tests/scene/*`, `tests/export.test.tsx` and `packages/utils/tests/*`: 139 passed, 1 skipped. `export.ts`: 97.14% lines, 88.41% branches.

Not run by those files, all in `configExportDimension`:

- `widthOrHeight` sizing (`:764`, `:795`, `:803`)
- `origin: "content"` (`:831-836`)
- non-positive size limits treated as unset (`:685`, `:688`)
- the fallback when a scale cannot be computed (`:821`)
- both size limits given at once (`:709-712`)

A text search of the repo's TypeScript found no other test setting `widthOrHeight` or `origin: "content"`.

The preview-versus-export size check uses whole-number sizes. Fractional content sizes are not compared.

## Blast radius

- Inside the repo: seven files import `scene/export.ts` at runtime (`context/map/evidence/3-structure.md`).
- Outside: `exportScene` and its config are public API. Consumers are **unknown (external)**.
- Co-change: of 12 commits touching `export.ts` in 12 months, 11 also touched `App.tsx`, 8 `renderElement.ts` and 6 `data/index.ts`. **Inference:** many were broad features, so this overstates real coupling.
- CI runs lint and type checks on pull requests; `test.yml` runs the suite on pushes to master.

## Historical context

- #12347 (2026-10-18) replaced the older export functions with `exportScene`. Its description says the API "may slightly break in the coming days/weeks yet".
- #12852 (2026-12-04) added `getExportSize` so the dialog could measure once and only multiply when the scale changes. The separate cheap path was deliberate. **Inference:** the repeated formula was a convenience, not a goal.
- #13089 (2026-12-17) added tiling and the preview hand-off in D4.

## Verification of claims

The structural claims were checked with ast-grep; results are in `context/changes/refactor-opportunities/research.md`, section "Verification of claims (ast-grep)".

## Open Questions

- Is upstream still changing the export API? The PR says so, which raises merge conflict risk for anything proposed upstream. A fork-only refactor is not affected.
- Is the SVG rounding difference (D7) intended?
- Answered in `refactor-opportunities`: `widthOrHeight` and `origin: "content"` behave as documented in the cases probed.
