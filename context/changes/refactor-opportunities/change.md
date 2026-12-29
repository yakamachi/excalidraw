---
change_id: refactor-opportunities
title: Rank the refactoring options for opening a saved drawing
status: impl_reviewed
created: 2026-12-29
updated: 2026-12-29
archived_at: null
---

## Notes

Intent: context/changes/open-drawing-analysis/research.md documents technical debt and structural risks in how a saved drawing is opened. This change answers the question that analysis left open on purpose: WHICH of these problems are worth fixing, in what target shape and in what order. We explore each recorded problem in code and history, then order them as refactor opportunities. Stages: exploration -> decision and plan -> implementation. During exploration no refactor happens and no decision is made. Result: this change's research.md, ending with a ranking of options with trade-offs. The owner reads the report first; the decision is made in planning, and refactoring starts only from an accepted plan.

## Owner's decision (2026-12-29)

**Chosen option:** C3, split `restore.ts` by job behind the same entry file. The research ranked it third.

**Why:** the owner wants clean code with separated concerns that is easier to test. The change can live in this fork and does not have to be merged upstream, so overlap with upstream work matters less.

**What the owner questioned:** the AI rated the split small to medium cost and low risk. The owner objected that the tests in this area are weak, and that a split can turn into a partial refactor and introduce regressions. The AI agreed: its trial split passed the same tests that also pass with 11 rules broken, and the rating left out the cost of writing tests. Corrected rating: medium cost; low risk only for unchanged moves that are proven identical.

**Resulting rules for the plan (proposed by the AI, accepted by the owner):**

1. Tests for the 11 unprotected rules come first, with a search for more gaps.
2. One group moves at a time, with no logic changes, and each move is proven identical.
3. Tidying the logic is outside this plan.

**Known trade-off:** this does not fix the lost drawings (C1), the owner's strongest complaint. A separate small change can follow for an unreadable saved drawing. On 2026-12-29 no open upstream pull request was found for that part; `#json=` (#12569, #12592, #12980), `#url=` (#13187) and blocked storage (#13188) are taken.

## Decisions made while planning (2026-12-29)

- **New fact:** the AI broke 61 more rules, and 42 of them went unnoticed. The total is 53 unprotected rules, not 11. This supports the owner's objection. One of the 53 can never run, so 52 can be tested.
- **Test style:** tables of rules with exact results. No snapshots, because `pnpm test:update` rewrites them.
- **Known bugs** (`font`, `isSidebarDocked`): moved unchanged and marked, not fixed.
- **Delivery:** two pull requests inside the fork, tests first, then moves. Each needs the owner's yes.

The owner accepted the AI's recommendation on these last three points and approved the six phases.

## Plan review (2026-12-29)

The review found 3 warnings and 4 observations. The owner accepted all seven fixes (`reviews/plan-review.md`).

- **Rule count:** 56 known unprotected rules instead of 53, of which 55 can be tested. Two gaps are new (`originalText-kept`, `special-end`), and the rule for missing arrow targets is now two rules, start and end.
- **Stricter checks:** a broken rule counts as noticed only if the test named after it fails. The rule check now also works after the split.

## Implementation (2026-12-29)

- All six phases are done, one commit each. The owner chose to continue without the first pull request, so nothing was pushed.
- **Quirk found, not fixed:** an arrow link in the old format is converted before the linked shape gets its default values. If that shape has no saved stroke width, the arrow is linked to the middle of the shape. Fixing it would change logic, which this plan rules out.
