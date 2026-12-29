<!-- IMPL-REVIEW-REPORT -->

# Implementation Review: Extract the export size calculation

- **Plan**: context/changes/refactor-opportunities/plan.md
- **Scope**: Phase 1 of 3
- **Reviewed phases**: 1
- **Date**: 2026-12-29
- **Verdict**: APPROVED
- **Findings**: 0 critical, 0 warnings, 1 observation
- **Reviewer**: the same agent that wrote the tests, without separate review agents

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

- Commit f2a9f5e60 adds one test file with 13 tests. No source file changed.
- Export tests: 152 passed, 1 skipped (139 passed before). Type check and lint clean.
- With the first 12 tests in place, 11 deliberate breaks in the calculation were tried one at a time. The new tests failed for all 11.
- In `configExportDimension`, the only size lines still not run are the fallback at `export.ts:820-822`, which the plan assigns to Phase 2.

## Findings

### F1: The plan missed a bare `fit: "contain"`

- **Severity**: OBSERVATION
- **Impact**: LOW, quick decision
- **Dimension**: Plan Adherence
- **Location**: packages/excalidraw/scene/export.ts:772
- **Detail**: Setting `fit: "contain"` without a width or height had no test and was not listed in the plan.
- **Fix**: Add a test in Phase 1.
- **Decision**: FIXED in f2a9f5e60
