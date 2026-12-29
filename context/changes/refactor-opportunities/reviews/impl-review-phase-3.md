<!-- IMPL-REVIEW-REPORT -->

# Implementation Review: Extract the export size calculation

- **Plan**: context/changes/refactor-opportunities/plan.md
- **Scope**: Phase 3 of 3
- **Reviewed phases**: 3
- **Date**: 2026-12-29
- **Verdict**: APPROVED, manual checks pending
- **Findings**: 0 critical, 0 warnings, 1 observation
- **Reviewer**: the same agent that wrote the change, without separate review agents

## Verdicts

| Dimension           | Verdict |
| ------------------- | ------- |
| Plan Adherence      | PASS    |
| Scope Discipline    | PASS    |
| Safety & Quality    | PASS    |
| Architecture        | PASS    |
| Pattern Consistency | PASS    |
| Success Criteria    | PASS    |

## Evidence

- Commit 988dbe962. `configExportDimension` is now 147 lines (318 before the refactor).
- Full suite: 188 files, 3381 tests passed. Type check, lint and formatting clean. Existing export tests unedited.
- Temporary tests, since removed. The layout function against its Phase 2 version: 300,000 generated inputs, no differences, warnings included. Full exports against the original code: 5,000 canvas and SVG comparisons, identical once generated ids are ignored. Old code compared with itself differs by those ids in the same number of cases (1,251).
- Nine deliberate breaks: eight caught. The ninth, swapping `exactLimit ?? maxLimit`, changes nothing because at most one of the two is set at that point.

## Findings

### F1: The first draft dropped the config copy

- **Severity**: OBSERVATION
- **Impact**: LOW, quick decision
- **Dimension**: Safety & Quality
- **Location**: packages/excalidraw/scene/export.ts, start of `configExportDimension`
- **Detail**: Without the copy, a caller changing its config while fonts load would have affected the export. No test covers this.
- **Fix**: Copy restored before the commit, with a comment saying why.
- **Decision**: FIXED in 988dbe962

## Manual checks

- The owner exported a drawing with two shapes and an arrow at 1×, 2× and 3×, and approved the result. File sizes: 752×467, 1504×934 and 2256×1401.
- An automated run against the local app covered what that drawing did not: text, a frame and SVG, in Chromium 153 and Firefox 155. In both, the size in the dialog equalled the PNG size for the whole drawing and for a single frame, at 1× and 2×. The agent looked at the 1× PNGs and the SVGs.
- Both ran before the empty-scene fix (a7be77481), which only affects content without a size.
