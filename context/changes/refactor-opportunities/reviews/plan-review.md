<!-- PLAN-REVIEW-REPORT -->

# Plan Review: Split `restore.ts` by Job

- **Plan**: context/changes/refactor-opportunities/plan.md
- **Mode**: Deep
- **Date**: 2026-12-29
- **Verdict**: REVISE at review, SOUND after the fixes
- **Findings**: 0 critical, 3 warnings, 4 observations

## Verdicts

Verdicts at the time of the review, before the fixes.

| Dimension             | Verdict |
| --------------------- | ------- |
| End-State Alignment   | WARNING |
| Lean Execution        | PASS    |
| Architectural Fitness | PASS    |
| Blind Spots           | WARNING |
| Plan Completeness     | WARNING |

## Grounding

10/10 paths ✓, symbols ✓, brief↔plan ✓, Progress↔Phase ✓

**Confirmed by running or searching:** all 52 listed rules went unnoticed by today's `restore` tests. The type check, lint and `check-moves.cjs` passed on the current code. `restore.ts` changed 26 times in 2026 and has eight product importers. A mixed drawing much like the one in Phase 2 gave the same values when repaired twice.

**Not checked:** the full test suite, the package build and the five-step rehearsal were not run again. Only 6 of the 52 broken rules were tried for testability. The main session did the codebase check itself, without a sub-agent.

## Findings

### F1 — The obvious test for `sticky-height` cannot pass its check

- **Severity**: ⚠️ WARNING
- **Impact**: 🔎 MEDIUM — real tradeoff; pause to reason through it
- **Dimension**: Plan Completeness
- **Location**: Phase 1, rule table and step 1.1
- **Detail**: `packages/element/src/newElement.ts` has a second fallback (`element.baseHeight || element.height`). With the rule broken, a normal note still gets the right `baseHeight`, and only `version` changes from 1 to 2. A test of `baseHeight` alone passes, so step 1.1 fails.
- **Fix**: Reword the rule and require the test to check `version` too.
- **Decision**: FIXED

### F2 — The rule check proves less than some rules say

- **Severity**: ⚠️ WARNING
- **Impact**: 🔎 MEDIUM — real tradeoff; pause to reason through it
- **Dimension**: Blind Spots
- **Location**: Phases 1–2, `rules.json`, `check-rules.mjs`
- **Detail**: `missing-arrow-target` broke both arrow ends together, `endIsSpecial` was not listed, and `originalText` broke only half of its rule. Any failing test counted as noticed.
- **Fix**: Split the entries and require the rule's text in a failing test's name.
- **Decision**: FIXED. 55 testable rules instead of 52. The trial also showed that `it.each("$rule")` shortens long names, so the plan requires `%s`.

### F3 — The safety net cannot be checked after the split

- **Severity**: ⚠️ WARNING
- **Impact**: 🏃 LOW — quick decision; fix is obvious and narrowly scoped
- **Dimension**: End-State Alignment
- **Location**: Critical Implementation Details, Phase 6
- **Detail**: `check-rules.mjs` edited only `restore.ts`, so it stopped working from Phase 3 on.
- **Fix**: Find each rule's code in `restore.ts` or `restore/*.ts`, and add the full run to Phase 6.
- **Decision**: FIXED. Tried on a throwaway copy with all seven files split: all 55 rules were found and broken. New step 6.8.

### F4 — No rule for upstream changes that arrive midway

- **Severity**: OBSERVATION
- **Impact**: 🏃 LOW — quick decision; fix is obvious and narrowly scoped
- **Dimension**: Blind Spots
- **Location**: Phases 3–6
- **Detail**: Upstream changes this file about every two weeks. A merge after `<base>` makes `check-moves.cjs` report a wrong move.
- **Fix**: No upstream merges between the end of Phase 2 and the end of Phase 6.
- **Decision**: FIXED

### F5 — "Only these files changed" misses new files

- **Severity**: OBSERVATION
- **Impact**: 🏃 LOW — quick decision; fix is obvious and narrowly scoped
- **Dimension**: Plan Completeness
- **Location**: Steps 2.5, 3.6, 4.6, 5.6, 6.6
- **Detail**: `git diff --stat` leaves out untracked files.
- **Fix**: Also run `git status --short -- packages excalidraw-app`.
- **Decision**: FIXED

### F6 — A lost re-export can go unnoticed

- **Severity**: OBSERVATION
- **Impact**: 🏃 LOW — quick decision; fix is obvious and narrowly scoped
- **Dimension**: Blind Spots
- **Location**: Phases 3–6, `check-moves.cjs`
- **Detail**: The script skipped re-exports, and nothing imports `AllowedExcalidrawActiveTools`.
- **Fix**: Compare the names exported by `restore.ts` before and after.
- **Decision**: FIXED. In the trial the script reported a removed export, a renamed export and a changed value.

### F7 — Two project conventions are left open

- **Severity**: OBSERVATION
- **Impact**: 🏃 LOW — quick decision; fix is obvious and narrowly scoped
- **Dimension**: Plan Completeness
- **Location**: Implementation Approach
- **Detail**: The plan avoided `pnpm test:update` without saying what replaces it, and did not say whether the change folder is committed.
- **Fix**: State both in the plan.
- **Decision**: FIXED
