# Split `restore.ts` by Job: Plan Brief

> Full plan: `context/changes/refactor-opportunities/plan.md` Research: `context/changes/refactor-opportunities/research.md`

## What & Why

`restore.ts` repairs every drawing that Excalidraw opens. It has 1,476 lines and seven jobs, which makes it hard to read and test. We add the missing tests, then give each job its own file. The owner chose this for clean code with separated concerns.

## Starting Point

The jobs call each other in one direction only, so the file can be split cleanly. The tests are weak: 56 known rules can be broken without any test failing.

## Desired End State

`restore.ts` becomes an entry file of about 20 lines, with seven files behind it. The 55 rules that can be tested have a test. Users and other code notice nothing.

## Key Decisions Made

| Decision | Choice | Why | Source |
| --- | --- | --- | --- |
| What to refactor | Split `restore.ts` (ranked third) | The owner wants clean, testable code, and the change can live in the fork | Owner, after research |
| Is it low risk? | Only if code moves unchanged | The owner doubted the AI's rating: weak tests, and a split can turn into a partial refactor | Owner |
| Order | Tests before moves | Today's tests pass even with broken rules | Owner |
| Test style | Tables of rules, no snapshots | A failure names the rule, and `pnpm test:update` cannot rewrite it | Plan |
| Known bugs (`font`, sidebar) | Move, don't fix | Any difference then means a mistake | Plan |
| Delivery | Two pull requests in the fork | Tests are useful even without the split | Plan |

## Scope

**In scope:**

- Tests for 55 rules and one mixed drawing
- Seven new files behind the same entry file

**Out of scope:**

- Changing or simplifying any logic, and fixing known bugs
- Lost drawings (C1) and reporting dropped elements (C2)
- Any upstream pull request

## Architecture / Approach

```
restore.ts (entry file, same names as today)
├── appState.ts    app settings
├── versions.ts    version bump
├── library.ts     library items ──► elements.ts
└── elements.ts    runs all steps in order
    ├── relations.ts      labels, frames, sticky notes
    └── element.ts        one element ──► arrowBinding.ts
```

Two checks protect the work. One breaks each rule to prove that a test notices. The other proves that every moved piece of code is identical.

## Phases at a Glance

| Phase | What it delivers | Key risk |
| --- | --- | --- |
| 1. Tests for single elements | 30 rules tested | A test describes a bug as correct |
| 2. Tests for the rest | 25 rules tested, all 55 proven | Rules nobody has listed stay untested |
| 3. Move app settings and version bump | 2 new files | Low, nothing else depends on them |
| 4. Move labels, frames, sticky notes | 1 new file | Order of steps |
| 5. Move single-element repair and arrow links | 2 new files | Biggest move, about 700 lines |
| 6. Move main function and library | 2 new files, final checks | Import loop if moved separately |

**Prerequisites:** none. The split was already rehearsed in a throwaway copy. **Estimated effort:** medium. Most of the work is writing the tests in Phases 1 and 2.

## Open Risks & Assumptions

- **Upkeep:** upstream changes this file often. After the split, each of those changes has to be moved by hand.
- **Unknown gaps:** 56 is what we found, not a complete list. The identical-code check covers this for the moves, but not for later logic changes.
- **No direct gain for users:** the split does not fix lost drawings.

## Success Criteria (Summary)

- Breaking any of the 55 rules makes its test fail, before and after the split.
- Every moved piece of code is identical, and all existing tests pass.
- A drawing looks the same after a reload, and after saving and opening a file.
