---
date: 2026-12-29T10:31:39+01:00
researcher: Claude Code (for the fork owner)
git_commit: 3f1c9d5376fba0d7890a8bc04e5b5c3b49a4c50f
branch: architect/repo-map
repository: excalidraw (fork)
topic: "Which export flow problems are worth refactoring, and in what order?"
tags: [research, codebase, refactor, image-export, verified]
status: complete
last_updated: 2026-12-29
last_updated_by: Claude Code (for the fork owner)
---

# Research: refactor opportunities in image export

No production code was changed. Labels: **evidence**, **inference**, **unknown**. Paths are under `packages/excalidraw/`. IDs D1-D7 come from `context/changes/export-flow-analysis/research.md`.

## Research Question

Which of the recorded problems are worth fixing, in what target shape and in what order?

## Candidates

| Problem | Candidate? | Why |
| --- | --- | --- |
| D1 One function, several jobs | yes, A | Fix changes structure |
| D2 Config overwritten while read | yes, part of A | Same lines, same fix |
| D3 Size formula in two places | yes, last step of A | Same calculation |
| D4 Measuring in two places | yes, C | Fix changes structure |
| D5 Scene embedding in two places | no | Intentional, documented in a comment |
| D6 Large dialog component | yes, B | Fix changes structure |
| D7 SVG not rounded | no | A behaviour decision, not structure |
| Untested sizing options | no | Input: prerequisite for A |

## Detailed Findings

### A. Size calculation inside `configExportDimension` (D1, D2, D3)

**Current shape (evidence).** `scene/export.ts:578-895` awaits font work at `:620`, `:734` and `:736`, and between and after those lines computes the layout. It assigns to the config copy 15 times (`:678-795`). Its two callers use only `exportingFrame` from the returned config, so the other overwritten values do not leak out.

**Why it looks like this.** The sizing options and the function's present form arrived together in #12347 (2026-10-18), an API rewrite. #13089 (2026-12-17) added the preview shortcut on top. Verdict: **accidental complexity**; no comment or PR text found defends keeping the arithmetic inside. One part is **deliberate**: #12852 gave the dialog a cheap size path so it would not re-measure on each scale change. That must stay cheap.

**Feasibility.** The arithmetic needs only the size options, the content bounds and padding. Today bounds are measured at `:747`, after fonts load at `:736`. The new function should take bounds as input and keep that order.

### B. `ImageExportModal` (D6)

**Current shape (evidence).** `components/ImageExportDialog.tsx:128-669`: 10 `useState`, 3 `useRef`, 3 `useMemo` and 2 `useEffect` calls. Options, preview drawing, size warnings and clipboard copying share one component. PNG progress already lives elsewhere, in `PngExportButton.tsx`.

**Why it looks like this.** Three feature PRs within two weeks in December each reworked it (#12852, #13089, #13091). Verdict: **accidental**, from fast growth.

**Feasibility.** The preview effect could move to a hook. It depends on frame timing, abort signals and the popout window, which are easy to break and only partly visible in jsdom. Needs a manual browser check.

### C. Preview and export measure separately (D4)

**Current shape (evidence).** `measurePreview` (`scene/export.ts:1351`) and `configExportDimension` each restore elements, prepare them and measure bounds. The three helpers have two call sites each: `:631`/`:1355`, `:669`/`:1357`, `:747`/`:1367`.

**Why it looks like this.** #13089 added it so the preview measures once. Verdict: **partly deliberate**. The preview measures without waiting for fonts, while the export measures after loading them. **Inference:** merging the two could change when text is measured.

**Feasibility.** Possible after A, but the timing difference must be understood first.

## Behaviour today, probed

A temporary test, since removed, exported a 200×100 rectangle at (50, 70) with the default 10 px padding.

| Options | Canvas | Note |
| --- | --- | --- |
| none | 220×120 |  |
| `widthOrHeight: 300` | 300×160 | as documented |
| `widthOrHeight: 300, scale: 2` | 600×320 |  |
| both limits, 300 and max 100 | 300×160 | `widthOrHeight` wins |
| `maxWidthOrHeight: 0` | 220×120 | ignored |
| `widthOrHeight: -5` | 220×120 | ignored |
| `origin: "content"`, x 10, y 20, 100×50 | 120×70 | same region as canvas x 60, y 90 |

`getExportSize` matched the real canvas in all 70 combinations of fractional content sizes and scales tried. So D3 is a maintenance cost, not a live bug. SVG sizes keep float noise (`79.94999999999999` where the canvas is 80).

## Refactor opportunities (ranked)

### 1. A: extract the size calculation

- **Now → target:** arithmetic buried in an async function → one pure, synchronous function in its own file, taking content bounds and size options and returning the layout. `configExportDimension` keeps fonts, elements and theme.
- **Why first:** it affects canvas, PNG, JPEG and SVG alike, and it makes public sizing rules testable without rendering. Cost is low: two call sites and strong tests nearby.
- **Blast radius:** `scene/export.ts`, one new file, tests. No public API change.
- **Path:** (1) tests recording today's behaviour, (2) move the arithmetic unchanged, (3) replace the overwritten config with named values, (4) share the final rounding with `getExportSize`. Each step can be reverted alone.
- **Prerequisite:** tests for `widthOrHeight`, `origin: "content"`, ignored non-positive limits and both limits at once.
- **Risk:** low. Keep the call after fonts load to preserve today's order. Correction 2026-12-29: an earlier version said calling it sooner would change text exports. That is not shown: `packages/element/src/bounds.ts` contains no text measuring.

### 2. B: move preview drawing out of the dialog

- **Now → target:** one 542-line component → dialog plus a preview hook.
- **Why second:** clear readability gain, but the behaviour is timing-heavy and the file was rewritten this month.
- **Blast radius:** the dialog and its tests.
- **Path:** extract the hook unchanged, then consider the two size warnings.
- **Prerequisite:** a manual check in Chrome and Firefox, including a popout window.

### 3. C: measure through one path

- **Now → target:** two measuring sequences → one shared step.
- **Why third:** small gain, and the font timing difference may be intended.
- **Blast radius:** preview and every export type.
- **Path:** only after A; first record whether font timing changes the preview size.
- **Prerequisite:** a test with a font that loads late.

### Considered and rejected

- **D5:** the two embedding calls differ on purpose. Merging them would alter saved scenes.
- **D7:** rounding SVG sizes changes output for library users. Ask upstream; do not slip it into a refactor.

## Verification of claims (ast-grep)

ast-grep 0.51.4, installed outside the repo.

| Claim | Verdict | Evidence | Method |
| --- | --- | --- | --- |
| `configExportDimension` has two callers | confirmed | `scene/export.ts:924`, `:1104` | ast-grep, grep |
| Config copy is assigned 15 times | confirmed | 13 `=` and 2 `-=`, `:678-795` | ast-grep |
| Three awaits inside the function | confirmed | `:620`, `:734`, `:736` | ast-grep |
| Measuring helpers have two call sites each | confirmed | `:631`/`:1355`, `:669`/`:1357`, `:747`/`:1367` | ast-grep |
| `getExportSize` has five call sites outside tests | confirmed | `scene/export.ts:1463`, `:1466`, `:1474`; `ImageExportDialog.tsx:114`, `:116` | ast-grep, grep |
| Dialog has 10 `useState`, 3 `useRef` | refined | ast-grep alone found 8 and 1; it missed calls with type arguments | ast-grep, grep |
| Function spans `:578-896` | refined | `:578-895` (report: 896) | awk |

No correction changes the ranking.

## Open Questions

- Will upstream change the export API again soon? This matters only for proposing the change upstream.
- About 40 open upstream PRs mention export in the title. They were not reviewed for overlap.
- Is the preview's font timing (C) intended?
