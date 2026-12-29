<!-- IMPL-REVIEW-REPORT -->

# Implementation Review: Split `restore.ts` by Job

- **Plan**: context/changes/refactor-opportunities/plan.md
- **Scope**: Full plan
- **Reviewed phases**: 1, 2, 3, 4, 5, 6
- **Date**: 2026-12-29
- **Verdict**: APPROVED
- **Findings**: 0 critical, 1 warning, 3 observations

## Verdicts

| Dimension           | Verdict                   |
| ------------------- | ------------------------- |
| Plan Adherence      | WARNING (fixed in triage) |
| Scope Discipline    | PASS                      |
| Safety & Quality    | PASS                      |
| Architecture        | PASS                      |
| Pattern Consistency | PASS                      |
| Success Criteria    | PASS                      |

## Evidence

- **Moved code:** 32 of 32 declarations are identical to `aee917401`. Two reviewers confirmed this, each with their own comparison.
- **Automated checks, run again on the final code:** full suite (3,422 tests), type check, lint, snapshots, and all 55 rules noticed when broken. The package build passed in Phase 6 on the same code and was not repeated.
- **Manual checks:** 1.5, 6.9, 6.10 and 6.11 were confirmed by the owner. For 2.6 the owner chose to continue without a pull request.
- **Test gaps in F1–F3:** reproduced in memory by the main session, except the version comparison in F3, which one reviewer tested. "Not noticed" refers to `restore.test.ts` and `restoreRules.test.ts`; other test files were not tried.

## After triage

All four findings are fixed. The full suite (3,427 tests), type check, lint, snapshots, moved-code check and all 55 rules passed again.

## Findings

### F1 — The mixed drawing does not notice a wrong order of steps

- **Severity**: ⚠️ WARNING
- **Impact**: 🏃 LOW — quick decision; fix is obvious and narrowly scoped
- **Dimension**: Plan Adherence
- **Location**: packages/excalidraw/tests/data/restoreRules.test.ts, "one drawing with everything"
- **Detail**: The plan wants this test to notice a wrong order. With the sticky note repair moved before the link repair, all restore tests still pass, because the note and its label already point at each other. The height of the note's label is not checked either.
- **Fix**: Store the link on one side only, so it has to be repaired first, and check the label's height.
- **Decision**: FIXED. The link is stored only on the label, not on the note: storing it only on the note did not expose the wrong order. With the steps swapped, two tests now fail.

### F2 — Four rules are tested in one direction only

- **Severity**: OBSERVATION
- **Impact**: 🏃 LOW — quick decision; fix is obvious and narrowly scoped
- **Dimension**: Safety & Quality
- **Location**: packages/excalidraw/tests/data/restoreRules.test.ts
- **Detail**: These changes are not noticed: fixed segments are always removed, a closed line always becomes a polygon, an old arrow link is always "inside" or an end link uses the start point, and a removed invisible element ignores the version of the local copy.
- **Fix**: Add the opposite case for each rule.
- **Decision**: FIXED. Five cases added. Each of the five mistakes now makes exactly one test fail.

### F3 — Two tests are weaker than they look

- **Severity**: OBSERVATION
- **Impact**: 🏃 LOW — quick decision; fix is obvious and narrowly scoped
- **Dimension**: Safety & Quality
- **Location**: packages/excalidraw/tests/data/restoreRules.test.ts
- **Detail**: "stays the same when it is repaired again" ignores version numbers, although they are stable and matter for collaboration. "an unknown old stroke width gets the default" also passes when the old format is not read at all; `restore.test.ts` covers that part. One comment is unclear.
- **Fix**: Compare whole elements, start from a non-default stroke width, and reword the comment.
- **Decision**: FIXED. Raising versions on every repair, and not reading the old stroke width, are now both noticed.

### F4 — The rule against `restore/index.ts` is only in the plan

- **Severity**: OBSERVATION
- **Impact**: 🏃 LOW — quick decision; fix is obvious and narrowly scoped
- **Dimension**: Architecture
- **Location**: packages/excalidraw/data/restore.ts
- **Detail**: `restore.ts` next to `restore/` is the only such pair under `packages/`. Nothing in the code says that an `index.ts` in the folder would make `./restore` unclear.
- **Fix**: Add a short comment to `restore.ts`.
- **Decision**: FIXED. Comment added above the re-exports.

## Not caused by this change

- Two line links to `restore.ts` in `dev-docs/docs/@excalidraw/excalidraw/api/utils/utils-intro.md` point to the wrong lines. They were already wrong before the split.
- One reviewer saw "exporting svg containing transformed images" in `export.test.tsx` fail when tests run in a random order.
