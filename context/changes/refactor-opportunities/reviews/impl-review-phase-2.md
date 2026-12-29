<!-- IMPL-REVIEW-REPORT -->

# Implementation Review: Extract the export size calculation

- **Plan**: context/changes/refactor-opportunities/plan.md
- **Scope**: Phase 2 of 3
- **Reviewed phases**: 2
- **Date**: 2026-12-29
- **Verdict**: APPROVED
- **Findings**: 0 critical, 1 warning, 1 observation
- **Reviewer**: the same agent that wrote the change, without separate review agents

## Verdicts

| Dimension           | Verdict |
| ------------------- | ------- |
| Plan Adherence      | PASS    |
| Scope Discipline    | PASS    |
| Safety & Quality    | WARNING |
| Architecture        | PASS    |
| Pattern Consistency | PASS    |
| Success Criteria    | PASS    |

## Evidence

- Commit 17a51b18f. `configExportDimension` went from 318 to 151 lines. `exportLayout.ts` imports one constant and nothing from `export.ts`.
- Full suite: 188 files, 3381 tests passed (3364 before Phase 1). Type check and lint clean. Existing export tests unedited.
- A temporary test, since removed, ran the old and new code on 3000 generated configurations, 4000 comparisons across canvas and SVG. No differences. Content always had a size in that run.

## Findings

### F1: `widthOrHeight` on content without a size gives a 0×0 canvas

- **Severity**: WARNING
- **Impact**: LOW, quick decision
- **Dimension**: Safety & Quality
- **Location**: packages/excalidraw/scene/exportLayout.ts, the `widthOrHeight` scale
- **Detail**: The scale is the target divided by the longest side. With an empty scene that is a division by zero, so the size becomes NaN and the canvas 0×0. The same arithmetic was in `export.ts` before the move. `maxWidthOrHeight` is not affected.
- **Fix**: Keep the scale at 1 when it is not finite, as the `contain` branch already does. Do it in its own commit with a test, after Phase 3, because it changes behaviour.
- **Decision**: FIXED in a7be77481, after Phase 3, with tests that failed before the fix

### F2: Option warnings now appear after fonts load

- **Severity**: OBSERVATION
- **Impact**: LOW, quick decision
- **Dimension**: Plan Adherence
- **Location**: packages/excalidraw/scene/exportLayout.ts
- **Detail**: The two development warnings about ignored options moved with the arithmetic, so they print slightly later. Production builds do not print them.
- **Fix**: None needed.
- **Decision**: ACCEPTED
