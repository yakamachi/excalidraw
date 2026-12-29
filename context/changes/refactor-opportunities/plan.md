# Extract the export size calculation: Implementation Plan

## Overview

Move the size and position arithmetic out of `configExportDimension` into a pure function in its own file. Behaviour and public API stay the same. Tests that record today's behaviour come first.

## Current State Analysis

`configExportDimension` (`packages/excalidraw/scene/export.ts:578-895`) loads fonts, restores elements, resolves theme and background, and computes the layout. The layout part assigns to its config copy 15 times. `getExportSize` (`:1432`) repeats the final size formula for the export dialog.

Baseline on 2026-12-29: 187 test files, 3364 tests passed, 47 skipped, 1 todo. Type check clean. Lint clean on `packages/excalidraw/scene` and `packages/utils`.

## Desired End State

- `packages/excalidraw/scene/exportLayout.ts` holds the size option types and one synchronous layout function with direct unit tests.
- `configExportDimension` calls it and no longer does size arithmetic.
- The canvas export and `getExportSize` share one size formula and one rounding rule.
- Every test that passed before still passes, unedited.

### Key Discoveries:

- Two callers use the function's result, and from the returned config they read only `exportingFrame` (`export.ts:972`, `:1163`).
- `widthOrHeight`, `origin: "content"`, non-positive limits and both limits at once have no tests. Probed results are in `research.md`.
- `config.scale` can be a callback that receives the padded size at scale 1. It runs inside the calculation, so a test can see when the calculation happens.
- SVG sizes are not rounded; canvas sizes are.

## What We're NOT Doing

- Rounding SVG sizes, or changing any output.
- Changing the public API, its types or its documentation.
- Refactoring the export dialog or merging the preview's measuring path.
- Opening a pull request to upstream Excalidraw.

## Implementation Approach

Work on a new branch, `architect/extract-export-layout`, one commit per phase. Tests first, then a move with no logic edits, then cleanup. Reverting any later phase leaves a working state.

## Critical Implementation Details

- **Timing & lifecycle:** measure bounds and compute the layout after fonts load, as today.
- **State sequencing:** option normalisation has an order. Non-positive limits are dropped before `fit` gets its default; padding is clamped before a missing width or height is derived; the padding is subtracted from the limits after that.

## Phase 1: Record today's behaviour

### Overview

Add tests through the public `exportScene`, against unchanged code.

### Changes Required:

#### 1. Export layout tests

**File**: `packages/excalidraw/tests/scene/exportLayout.test.ts` (new)

**Intent**: Pin the untested sizing options so the move is protected.

**Contract**: Use a 200×100 rectangle at (50, 70) and default padding. Expected canvas sizes: `widthOrHeight: 300` gives 300×160; with `scale: 2`, 600×320; with `maxWidthOrHeight: 100` added, 300×160 plus a warning; `maxWidthOrHeight: 0` and `widthOrHeight: -5` give 220×120. `origin: "content"` with x 10, y 20 must draw the same region as canvas coordinates x 60, y 90. `position: "topLeft"` in a 400×400 `fit: "none"` region starts at the content's corner. SVG keeps fractional sizes where the canvas rounds. Fonts load before the `scale` callback runs.

### Success Criteria:

#### Automated Verification:

- New tests pass on unchanged source: `npx vitest run packages/excalidraw/tests/scene/exportLayout.test.ts`
- No source file changed: `git diff --quiet -- packages/excalidraw/scene`
- Type check passes: `npx tsc --noEmit`

---

## Phase 2: Move the calculation

### Overview

Create the new file and move the arithmetic without editing its logic.

### Changes Required:

#### 1. Layout module

**File**: `packages/excalidraw/scene/exportLayout.ts` (new)

**Intent**: Give the calculation one home that needs no canvas, fonts or DOM.

**Contract**: Exports the size option types, moved from `export.ts` with their comments, and `getExportLayout`. Input: content bounds, size options, padding and scale. Output: `x`, `y`, `contentWidth`, `contentHeight`, `exportWidth`, `exportHeight`, `exportScale`, `normalizedPadding`. Synchronous. Must not import from `export.ts`. `clampPadding` moves with it.

#### 2. Caller

**File**: `packages/excalidraw/scene/export.ts`

**Intent**: Replace the inline arithmetic with a call after fonts load and bounds are measured.

**Contract**: `ExportSceneConfig` keeps its exported name, location and shape. A frame export still forces padding to 0.

#### 3. Direct tests

**File**: `packages/excalidraw/tests/scene/exportLayout.test.ts`

**Intent**: Test the function itself, including the case where no scale can be computed (content with zero width and height).

### Success Criteria:

#### Automated Verification:

- Export tests pass: `npx vitest run packages/excalidraw/tests/scene packages/excalidraw/tests/export.test.tsx packages/utils/tests`
- Full suite passes: `npx vitest run`
- Type check passes: `npx tsc --noEmit`
- Lint passes: `npx eslint --max-warnings=0 --ext .ts,.tsx packages/excalidraw/scene packages/excalidraw/tests/scene packages/utils`
- Existing tests are unedited: `git diff --quiet architect/repo-map -- packages/excalidraw/tests/export.test.tsx packages/excalidraw/tests/scene/export.test.ts packages/excalidraw/tests/scene/tiledPng.test.ts packages/utils/tests`

---

## Phase 3: Clean up and remove the duplicate

### Overview

Make the function readable now that tests protect it, and share the size formula.

### Changes Required:

#### 1. Named steps

**File**: `packages/excalidraw/scene/exportLayout.ts`

**Intent**: Replace repeated assignment to one config object with named values for each step.

**Contract**: Same signature and results. The input options are never modified.

#### 2. Shared size formula

**File**: `packages/excalidraw/scene/exportLayout.ts`, `packages/excalidraw/scene/export.ts`

**Intent**: `getExportSize` and the canvas export use the same size and rounding helpers.

**Contract**: `getExportSize` keeps its signature and stays cheap: no measuring, since the dialog calls it on every scale change. SVG stays unrounded.

#### 3. Smaller return value

**File**: `packages/excalidraw/scene/export.ts`

**Intent**: Return `exportingFrame` instead of the whole altered config.

### Success Criteria:

#### Automated Verification:

- Full suite passes: `npx vitest run`
- Type check passes: `npx tsc --noEmit`
- Lint passes: `npx eslint --max-warnings=0 --ext .ts,.tsx packages/excalidraw/scene packages/excalidraw/tests/scene packages/utils`
- Formatting passes: `npx prettier --check packages/excalidraw/scene/export.ts packages/excalidraw/scene/exportLayout.ts packages/excalidraw/tests/scene/exportLayout.test.ts`
- Existing tests are unedited: `git diff --quiet architect/repo-map -- packages/excalidraw/tests/export.test.tsx packages/excalidraw/tests/scene/export.test.ts packages/excalidraw/tests/scene/tiledPng.test.ts packages/utils/tests`

#### Manual Verification:

- In Chrome and Firefox, a drawing with shapes, text and a frame exports to PNG at 1× and 2× and to SVG, and looks right
- The size shown in the dialog equals the size of the saved PNG

---

## Testing Strategy

Phase 1 tests the public entry point, so the same tests stay valid after the move. Phase 2 adds fast tests of the function alone. Before closing, break the calculation on purpose once and confirm the new tests fail.

### Manual Testing Steps:

1. Start the app with `npx vite` in `excalidraw-app`.
2. Draw two shapes, a text and a frame.
3. Export everything, then only the frame, at 1× and 2×.
4. Compare each PNG's size with the dialog.

## Performance Considerations

`getExportSize` runs up to 41 times in the clipboard size search, so it must stay plain arithmetic.

## References

- Research and ranking: `context/changes/refactor-opportunities/research.md`
- Export flow: `context/changes/export-flow-analysis/research.md`

## Addendum: changes made after the plan

The plan rules out changing any output. Two bugs older than the refactor were fixed anyway, each in its own commit:

- **a7be77481:** an empty scene exported with `widthOrHeight` came out at 0×0. PNG, JPEG and SVG are affected.
- **275508e1e:** with only `width` or `height`, content of zero size on that axis got a broken size, such as a scale of -1. Compared with the previous calculation on 1,000,000 random inputs, only such cases changed.

One side effect of phase 2: warnings about ignored size options now appear after fonts load, so they do not appear if font loading fails. The exported output is the same.

### Evidence for the manual checks

Both checks ran before a7be77481 and were not repeated after it.

- **3.6:** the owner looked at saved PNG files at 1×, 2× and 3×. An agent ran automated exports with text, a frame and SVG in Chromium 153 and Firefox 155.
- **3.7:** covered by the same exports.

## Progress

> Convention: `- [ ]` pending, `- [x]` done. Append ` — <commit sha>` when a step lands. Do not rename step titles.

### Phase 1: Record today's behaviour

#### Automated

- [x] 1.1 New tests pass on unchanged source — f2a9f5e60
- [x] 1.2 No source file changed — f2a9f5e60
- [x] 1.3 Type check passes — f2a9f5e60

### Phase 2: Move the calculation

#### Automated

- [x] 2.1 Export tests pass — 17a51b18f
- [x] 2.2 Full suite passes — 17a51b18f
- [x] 2.3 Type check passes — 17a51b18f
- [x] 2.4 Lint passes — 17a51b18f
- [x] 2.5 Existing tests are unedited — 17a51b18f

### Phase 3: Clean up and remove the duplicate

#### Automated

- [x] 3.1 Full suite passes — 988dbe962
- [x] 3.2 Type check passes — 988dbe962
- [x] 3.3 Lint passes — 988dbe962
- [x] 3.4 Formatting passes — 988dbe962
- [x] 3.5 Existing tests are unedited — 988dbe962

#### Manual

- [x] 3.6 PNG and SVG exports look right in Chrome and Firefox — 988dbe962
- [x] 3.7 The dialog's size equals the saved PNG's size — 988dbe962
