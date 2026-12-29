<!-- IMPL-REVIEW-REPORT -->

# Implementation Review: Extract the export size calculation

- **Plan**: context/changes/refactor-opportunities/plan.md
- **Scope**: Full plan, plus the later bug fix a7be77481
- **Reviewed phases**: 1, 2, 3
- **Date**: 2026-12-29
- **Verdict**: NEEDS ATTENTION when reviewed; all findings since triaged by the owner
- **Findings**: 0 critical, 4 warnings, 4 observations
- **Reviewers**: two separate review agents that did not read the earlier phase reviews. The author's agent reran the plan's checks, reproduced F1 and compiled this report.

## Verdicts

| Dimension           | Verdict |
| ------------------- | ------- |
| Plan Adherence      | PASS    |
| Scope Discipline    | WARNING |
| Safety & Quality    | WARNING |
| Architecture        | PASS    |
| Pattern Consistency | PASS    |
| Success Criteria    | WARNING |

## Evidence

- **No regression found.** Both reviewers compared old and new calculations on random inputs: 400,000 and 2,000,000. The three refactor phases gave no differences. In the final code, the differences they inspected come from the intended empty-scene fix.
- **Public API compatible.** One reviewer generated and compared the type declarations of both versions.
- **Plan checks rerun:** 188 files, 3,384 tests passed, 47 skipped, 1 todo. Type check, lint and formatting clean. Existing export tests unedited.
- **Not checked:** real browsers and actual PNG/JPEG encoding were not part of this review.

## After triage

All 3,394 active tests pass, with type check, lint and formatting clean. Seven deliberate breaks of the newly tested rules were all caught. The fixes had no second independent review.

## Findings

### F1: Content without height or width can get a broken size

- **Severity**: ⚠️ WARNING
- **Impact**: 🔎 MEDIUM: real tradeoff; pause to reason through it
- **Dimension**: Safety & Quality
- **Location**: packages/excalidraw/scene/exportLayout.ts:266-276, 297-306
- **Detail**: When only `width` or `height` is given and the content has no size on that axis, the other side of the frame does not include the padding. A 10×0 line with `height: 100` gets scale -1. An empty scene with `width: 300` gets a calculated height of 0, which the canvas rounds up to 1. This is older than the refactor, but a7be77481 fixed only the `widthOrHeight` case. It needs content of exactly zero size on one axis; a line with the default hand-drawn style did not trigger it.
- **Fix**: When the ratio cannot be derived, use the content size plus padding on both sides. Add tests for a flat line and an empty scene.
  - Strength: One change covers both cases.
  - Tradeoff: Another output change outside the original plan, so it needs its own commit.
  - Confidence: HIGH: reproduced by a reviewer and again by the author's agent.
  - Blind spot: An empty scene whose padding is clamped to 0 still becomes 1×1.
- **Decision**: FIXED in 275508e1e

### F2: Nothing tests that a frame export drops its padding

- **Severity**: ⚠️ WARNING
- **Impact**: 🏃 LOW: quick decision; fix is obvious and narrowly scoped
- **Dimension**: Success Criteria
- **Location**: packages/excalidraw/scene/export.ts:557
- **Detail**: The plan states this rule. The code is right, but removing the rule broke no export test.
- **Fix**: Export a 100×100 frame with default padding and with `padding: 50`; expect 100×100 both times.
- **Decision**: FIXED in 39a0718a4

### F3: Three calculation rules have no test

- **Severity**: ⚠️ WARNING
- **Impact**: 🏃 LOW: quick decision; fix is obvious and narrowly scoped
- **Dimension**: Success Criteria
- **Location**: packages/excalidraw/scene/exportLayout.ts:193, 318-324; packages/excalidraw/scene/export.ts:533-558
- **Detail**: Deliberate breaks passed all export tests for: centring scaled content, passing only `y`, and measuring the content after fonts load. The code is right today.
- **Fix**: Add one test for each. The centring test should also check the returned sizes at `scale: 2`.
- **Decision**: FIXED in 39a0718a4

### F4: The manual checks have too little evidence

- **Severity**: ⚠️ WARNING
- **Impact**: 🏃 LOW: quick decision; fix is obvious and narrowly scoped
- **Dimension**: Success Criteria
- **Location**: plan.md, Progress 3.6 and 3.7
- **Detail**: Both rows are ticked without saying who checked what. The owner checked PNG files at 1×, 2× and 3×. The agent ran automated exports with text, a frame and SVG in Chromium 153 and Firefox 155. Both ran before a7be77481.
- **Fix**: Record this under the rows.
- **Decision**: FIXED in the plan addendum

### F5: The bug fix is missing from the plan

- **Severity**: 🔵 OBSERVATION
- **Impact**: 🏃 LOW: quick decision; fix is obvious and narrowly scoped
- **Dimension**: Scope Discipline
- **Location**: plan.md, "What We're NOT Doing"; change.md
- **Detail**: The plan rules out changing any output, and a7be77481 changes it for empty scenes, SVG included. `change.md` still says "Exploration only".
- **Fix**: Add an addendum to the plan, update `change.md`, and add an SVG test for the empty scene.
- **Decision**: FIXED in the plan addendum, `change.md` and 39a0718a4

### F6: Two comments need correcting

- **Severity**: 🔵 OBSERVATION
- **Impact**: 🏃 LOW: quick decision; fix is obvious and narrowly scoped
- **Dimension**: Safety & Quality
- **Location**: packages/excalidraw/scene/export.ts:378-382; packages/excalidraw/scene/exportLayout.ts:32
- **Detail**: "The ways to size the export" now describes the whole export config instead of the size options. The `widthOrHeight` comment promises an exact size, which an empty scene does not get.
- **Fix**: Move the first comment to `ExportSizeConfig`; add one sentence to the second.
- **Decision**: FIXED in 39a0718a4

### F7: Invalid numbers are not refused

- **Severity**: 🔵 OBSERVATION
- **Impact**: 🔎 MEDIUM: real tradeoff; pause to reason through it
- **Dimension**: Safety & Quality
- **Location**: packages/excalidraw/scene/exportLayout.ts:171, 334-337
- **Detail**: `NaN`, `Infinity`, or a zero or negative `width` can produce a broken size. This is older than the refactor.
- **Fix**: Leave it for a separate change, because it decides how a public API treats bad input.
  - Strength: Keeps this change small.
  - Tradeoff: The weakness stays.
  - Confidence: MEDIUM: how often library users hit it is unknown.
  - Blind spot: Library users outside this repository.
- **Decision**: ACCEPTED: left for a separate change

### F8: Warnings about ignored options appear later

- **Severity**: 🔵 OBSERVATION
- **Impact**: 🏃 LOW: quick decision; fix is obvious and narrowly scoped
- **Dimension**: Plan Adherence
- **Location**: packages/excalidraw/scene/exportLayout.ts:199, 206
- **Detail**: They now appear after fonts load, so not at all if font loading fails. Output is unaffected.
- **Fix**: None; mention it in the plan addendum.
- **Decision**: ACCEPTED: noted in the plan addendum
