---
date: 2026-12-29T16:00:00+01:00
researcher: Claude Code (Opus 5.6) with three sub-agents
git_commit: 7eeae59aea1d891ad9d11f46a05d30506382fdeb
branch: architect/excalidraw-fresh
repository: excalidraw (fork)
topic: "Which problems in opening a saved drawing are worth fixing, in what shape and in what order"
tags: [research, refactoring, persistence, restore, share-links, verified]
status: complete
last_updated: 2026-12-29
last_updated_by: Claude Code (Opus 5.6)
last_updated_note: "Added ast-grep verification, then a follow-up from planning"
verified_at_commit: 7eeae59aea1d891ad9d11f46a05d30506382fdeb
---

# Research: refactor opportunities in opening a saved drawing

## Research question

`context/changes/open-drawing-analysis/research.md` (below: "the analysis") lists technical debt in how a saved drawing is opened. Which of these problems are worth fixing, in what target shape, and in what order? This report only proposes a ranking. The owner decides in the planning step.

**Labels:** **[E]** evidence from code, git or GitHub · **[R]** reproduced by running · **[I]** inference · **[U]** unknown

**Short paths:** `app` = `excalidraw-app/App.tsx` · `editor` = `packages/excalidraw/components/App.tsx` · `restore`, `blob` = `packages/excalidraw/data/*.ts` · `backend`, `localStorage`, `LocalData` = `excalidraw-app/data/index.ts`, `localStorage.ts`, `LocalData.ts`

## Every recorded problem, classified

A **candidate** is a problem whose fix would change the structure of the code. The rest feeds into cost and feasibility.

| # | Problem in the analysis | Class |
| --- | --- | --- |
| C1 | A failed load looks like an empty drawing | **candidate** |
| C2 | The repair step drops elements without reporting it | **candidate** |
| C3 | `restore.ts` has several jobs; conversions are mixed into defaults | **candidate** |
| C4 | Data is repaired twice, or not at all; each caller picks its own options | **candidate** |
| C5 | A second reader of the raw stored drawing | **candidate** |
| C6 | Autosave writes elements, app state, timestamp and images separately | **candidate** |
| C7 | `restore.ts` and `transform.ts` both build complete elements | **candidate** |
| N1 | Size check outside the safety block (`restore:1042-1043`) | single defect |
| N2 | Missing `await` (`backend:249`) | single defect, belongs to C1 |
| N3 | Conversions of `font` and `isSidebarDocked` do not work | two single defects |
| N4 | Failure paths, old formats and round trip not tested | test gap |
| N5 | `restore.mdx` and the comment at `restore:800` are wrong | docs gap |
| N6 | Two open tabs: the last writer wins | product decision, see C6 |

## Summary

1. **C1 is the strongest.** It loses real work, history shows nobody chose it, and the fix stays inside the app. [R, E]
2. **C2 is second.** Carrying on after a bad element is a deliberate choice. Saying nothing about it is not. A report can be added without changing the public function. [E]
3. **C3 is third.** Splitting the file is mechanically safe, but **the tests hardly protect the rules inside it**: 11 of 18 rules can be broken without any test failing. Upstream also edits this file constantly, so a split has a lasting cost for this fork. [R, E]
4. C1 and C2 together answer the owner's main complaint: losing work without an explanation. They touch different files and can be done one after the other.

## Candidates

### C1. A failed load looks like an empty drawing

**Current shape**

- `importFromBackend` returns `ImportedDataState`, where every field is optional, so `{}` is a valid answer (`backend:216`). `importFromLocalStorage` returns `[]` for "nothing stored", "storage blocked" and "unreadable" alike (`localStorage:37`). [E]
- Each failure is known before the scene is replaced: `backend:223` and `:251`, `app:318`, `localStorage:53`. The knowledge is then thrown away. [E]
- The same file already has the pattern a fix needs: `ExportToBackendResult`, a type that is either a result or an error (`backend:258`). [E]
- Another reader of the same storage already separates missing, empty and unreadable (`excalidraw-app/ExcalidrawPlusIframeExport.tsx:50`, `:59`, `:83` (report: `:85`)). [E]

**Intent: accidental, high confidence**

- The swallowed error dates from March 2020, with the comment "Do nothing because elements array is already empty". [E]
- The same accident was recognised once: #2677 added the `isLoading` guard, but only for the loading phase. [E]
- Constraint to keep: an empty drawing is valid. Maintainers rejected special treatment of empty canvases for file saves in #1034. [E]

**Feasibility: cost S–M, risk low to medium**

- Two or three app files, plus one new text for unreadable storage. No public API. [E]
- Testable today in the simulated browser; all three losses were reproduced there. [R]
- **Traps:**
  - Returning "no scene" is not the same as "leave the scene alone". In a running tab, `app:581` has already switched loading on, and nothing would switch it off. [E, by reading]
  - Declining a `#json=` link still marks the scene as external (`app:364-371`), so local images are looked up in the wrong place. Reusing that path would copy the problem. [E, by reading]
  - Tab sync has the same weakness: unreadable storage would empty a healthy tab (`app:608-611`). [E, by reading]

### C2. The repair step drops elements without reporting it

**Current shape**

- Elements vanish without the caller knowing at `restore:804` (unknown type), `:1035` (error) and `:1022` (old `selection`, on purpose). [E]
- Others are marked deleted: empty text (`:635`), oversized lines (`:153`), invisible elements (`:1042-1051`). Autosave then leaves them out. [E]
- `restoreElements` returns a plain list, so the reason is lost at the point where it is known. [E]
- Every loading path can already show a message through `appState.errorMessage`. Collaboration, export and library calls should stay quiet. [E for the channel, I for who stays quiet]

**Intent: mixed, high confidence**

- **Deliberate:** dropping and carrying on. #1664 (2020) and #10673 (2026): "we shouldn't kill the whole restore process". [E]
- **Omission:** telling the user. No discussion of it was found in the pull requests or in eight targeted searches. Discord is not visible. [E for the search, I for the conclusion]
- **Beyond this report:** keeping unknown elements instead of dropping them would change what the product promises. That is a product decision, not a code-structure one.

**Feasibility: S for the report, M with messages on every path; risk low if opt-in**

- The public return type can stay a list. Possible carriers: compare ids before and after, an optional callback, or a sibling function that returns elements plus report. Planning chooses. [E]
- The report must come from the first repair. By the second one the elements are already gone. [I]
- Oversized lines are not dropped but marked deleted, so comparing ids alone would miss them. [E]

### C3. `restore.ts` has several jobs

**Current shape**

The calls inside the file form a one-way tree, with no loops between groups. [E, call graph]

| Group | Where | Calls other groups |
| --- | --- | --- |
| App state | `:225-249`, `:1228-1433` | none |
| Version bump | `:1203-1226` | none |
| Labels, frames, sticky notes | `:807-997` | none |
| Arrow links | `:354-484` | none |
| One element: defaults and old formats | `:131-352`, `:486-805` | arrow links |
| Running all steps, plus elbow fixes | `:999-1191` | one element; labels and frames |
| Library | `:1435-1476` | running all steps |

The hard part is **inside** functions. Defaults, conversions and repairs are interleaved in `restoreElement`, `restoreElementWithProperties` and `restoreAppState`. Some rules also rely on another step that runs later (`:391` relies on `:1101-1116`). [E]

**Intent: accidental growth, high confidence; several rules inside are deliberate**

- It grew from 196 lines in 2020 to 1,476 in 2026, through 164 pull requests. About 12 added a new job. [E; the count of 12 is I]
- Four documented cases show one job breaking another, for example #5956, fixed 17 days later by #6029. [E]
- A deliberate rule to keep: output of this file is saved, so "a value this version rewrites is a value no later version can ever introduce" (`:306-314`). [E]

**Feasibility: two different jobs**

|  | Move groups into files | Separate old formats from defaults |
| --- | --- | --- |
| **Cost** | S–M | M–L |
| **Risk** | low | medium to high: output is saved and shared in collaboration |
| **Checked** | done in a disposable copy: compiler and lint passed at each of 5 stages, all tests passed at the end [R] | not tried |

- `restore.ts` can stay as the entry file and re-export the same names, so no caller changes. The library has to move together with `restoreElements`, or lint reports a loop. [R]
- **Missing protection [R]:** breaking 18 rules one at a time left 11 unnoticed. The main session then broke those 11 **all at once** in a copy: all 187 test files and 3,364 tests still passed. The 11 rules:
  - links: missing frame, missing arrow target
  - arrows: old binding format, invalid elbow, self-bound elbow
  - old fields: sticky `maxHeight`, `boundElementIds`, `strokeSharpness`
  - own properties: line `polygon`, image `crop`, frame `name`
- **Lasting cost for the fork [E, 2026-12-29]:** 103 open upstream pull requests touch `restore.ts`, and it changed in 26 pull requests this year. After a split, each later upstream change has to be moved over by hand.

### C4. Data is repaired twice, or not at all

- **Current shape:** app start repairs at `app:244` and again at `editor:3742`. The second pass gave the same values in 12 of 13 test cases; an invisible element gets a higher version number. It costs about 13 ms for 5,000 simple elements. Tab sync repairs nothing. [R; tab sync E]
- **Intent: mixed.** The editor's own repair protects it from host data and must stay. The app's repeat looks like a leftover: "quick hack… we'll need to go through the code and clean everything up" (review of #2313). The different options are partly deliberate: turning on `repairBindings` for collaboration would detach labels again (#6237). Tab sync: unknown. [E, except "leftover", I]
- **Feasibility:** S–M, risk medium. Tab sync cannot be tested as written, because it returns early in tests (`app:599`). [E]

### C5. A second reader of the raw stored drawing

- **Current shape:** `ExcalidrawPlusIframeExport.tsx:54-62` parses the stored text itself and sends unrepaired elements to Excalidraw+. [E]
- **Intent:** accidental duplication, medium confidence (#8514). [I]
- **Feasibility:** S, risk low, but what Excalidraw+ accepts is unknown. It fits best after C1 settles what the reader returns. [U, I]

### C6. Autosave writes in separate steps

- **Current shape:** one writer and one caller (`LocalData:90`, `app:735`). If the app state no longer fits, the new elements are stored but the timestamp is not, while the banner says changes will not be saved. [R]
- **Intent:** two stores are deliberate, high confidence. In #9810 a maintainer notes that browsers evict IndexedDB more often than localStorage. The separate steps follow from that choice. [E, I]
- **Feasibility:** S for reordering, L for one store, which means migrating users' data. What should happen between two tabs is a product decision; upstream #13161 is working on it. [E]

### C7. Two files build complete elements

- **Current shape, correcting the analysis:** `transform.ts` builds through the factories in `newElement.ts`. The two real sources are `newElement.ts` and `restore.ts`, and they already share `DEFAULT_ELEMENT_PROPS`. [E]
- **Intent: deliberate, high confidence.** #6546 separated them on purpose. One fills in a new element, the other must not rewrite saved values. [E]
- **Feasibility:** a test that compares the two is cheap. Merging them is not: changing one default broke 100 tests. [R]

## Protection that exists today

- **Local checks:** compiler 9 s, full suite 34 s. [R]
- **On pull requests:** formatting, lint, compiler and the full suite run in CI. Whether Actions are switched on in this fork is unknown. [E, U]
- **Weak spots:** coverage limits are global, so one file can get worse unnoticed. The pre-commit hook is switched off. [E]
- **Cannot be shown in the simulated browser:** real storage limits, saving while a tab closes, two real tabs, and how a message looks. [E]

## Refactor opportunities (ranked)

Ranked by what the debt costs the user, compared with the cost and risk of changing it.

### 1. C1: make a failed load explicit

- **Current → target shape:** "nothing" stands for both empty and failed → an **explicit load result** that is either a drawing or a reason for failure.
- **Why first:** the worst damage of all candidates (a whole drawing), reproduced three ways, with a contained and cheap fix. No history argues for keeping it.
- **Blast radius:** `app`, `backend`, `localStorage`, one or two texts. No npm API, collaboration logic or export. Collaboration links pass through the same function, so their tests are the guard.
- **Path:** (1) tests that record today's losses → (2) failed `#url=` keeps the drawing → (3) failed `#json=` keeps it, with the missing `await` → (4) unreadable storage: message, raw text kept → (5) no image clean-up after a failed load. Each step stands alone and can be reverted.
- **First prerequisite:** a new `excalidraw-app/tests/openDrawing.test.tsx` that starts with a stored drawing, makes the load fail, waits for autosave, and checks what is stored. One app start per test file, or a reset of the collaboration state: a second start in the same file can hide the loss.
- **Trade-off:** upstream has open fixes for parts of this (#12569, #12592, #12980, #13187). If one lands, this fork has to reconcile.

### 2. C2: let the repair step report what it dropped

- **Current → target shape:** a list, with losses known only inside → **repair result plus an opt-in report** (id, type, reason).
- **Why second:** the damage is smaller (some elements, not the whole drawing) but silent and permanent after autosave. The report is small and additive. The messages are the larger part of the work.
- **Blast radius:** `restore`, `blob`, then the loading paths that show a message. The other callers stay unchanged if the report is opt-in. A new optional parameter would be a small public addition.
- **Path:** (1) tests → (2) report without any message → (3) message when opening a file → (4) message at app start and for links.
- **First prerequisite:** one test in `restore.test.ts` with an unknown type, an element that throws, an old `selection`, a duplicate id and an oversized line, stating exactly what survives.
- **Trade-off:** the message says that something was lost; it does not bring it back. Too many warnings would be ignored, so deliberate removals must not be reported.

### 3. C3: split `restore.ts` by job, behind the same entry file

- **Current → target shape:** seven groups in one file → **one file per job**, with `restore.ts` re-exporting the same names.
- **Why third:** it prevents no loss by itself, and the fork pays for it with every upstream update. In return the file becomes readable and testable in parts. The 11 missing tests are worth having even without the split.
- **Blast radius:** moving code changes no caller. Changing rules inside functions reaches files, paste, library, export, collaboration and host apps.
- **Path:** (1) tests for the 11 unprotected rules → (2) app state → (3) version bump → (4) labels, frames, sticky notes → (5) one element and arrow links → (6) running all steps, with the library. One commit per group.
- **First prerequisite:** one explicit check in `restore.test.ts` for each of the 11 rules.
- **Trade-off:** moving gives separation, but not simpler rules. Separating old formats from defaults is the deeper simplification, and it is a later, riskier job.

### Order and overlap

- C1 and C3 touch different files and can run in parallel.
- C2 and C3 touch the same functions, so one has to follow the other.
- C1 does not need C2, but both use the same message channel.
- A maintainer's draft, #13160, already fixes the `font` conversion (N3).

### Considered and not ranked

| Candidate | Why not |
| --- | --- |
| C4 repeated or missing repair | Little harm from repeating. Tab sync matters more, but is untestable as written, and upstream is changing it (#13161, #12954). Revisit after C1 |
| C5 second reader | Small and harmless today. The receiver's expectations are unknown. Natural follow-up to C1 |
| C6 separate writes | The deliberate part is right. The rest is a data migration or a product decision |
| C7 two builders | Deliberate separation. A comparison test gives most of the benefit |

## Open questions

1. How do host apps and Excalidraw+ depend on the current silent behaviour?
2. Which of the 16 old formats still occur in real files?
3. Will upstream merge any of the open C1 pull requests, and when?
4. Can the self-bound elbow repair (`restore:1149`) still be reached? One run suggests an earlier check always resets such arrows first. [I]

## How this was checked

- Three sub-agents: current shape, history, feasibility. All trials ran in copies outside the repository.
- The main session re-ran the central test claim (11 rules broken together) and read the code behind each trap.
- Pull request counts are minimums, taken on 2026-12-29.

## Claim verification (ast-grep)

Run on 2026-12-29 at commit `7eeae59ae` with ast-grep 0.51.4, which searches code by its structure instead of its text. Rules ran over both `.ts` and `.tsx` files, and counts were compared with `git grep`. Test files are excluded.

| Claim | Verdict | Evidence | Method |
| --- | --- | --- | --- |
| C1: `importFromBackend` has one caller | confirmed | `app:263` | `importFromBackend($$$A)` |
| C1: the stored drawing is read through `importFromLocalStorage` in two places, start and tab sync | confirmed | `app:234`, `:608` | `importFromLocalStorage($$$A)` |
| C1: the two places that load a scene do not handle a failed promise | confirmed | `app:566`, `:583`. The only `.catch` is at `:294`, which reloads a tab that was opened in the background | calls to `initializeScene`, then those with `.catch` |
| C1: loading is switched on at `app:581` and off only on another path | confirmed | `app:581` on, `:351` off; no other place in this file | `kind: pair`, key `isLoading` |
| C1: a result-or-error type already exists | confirmed | `backend:258` | `kind: type_alias_declaration` |
| C1: another reader separates missing, empty and unreadable | refined | `ExcalidrawPlusIframeExport.tsx:50`, `:59`, `:83`; the last line number was wrong | `kind: throw_statement` |
| C2: elements are dropped at three points and marked deleted at three | confirmed | dropped: `restore:804`, `:1022`, `:1037`; marked: `:160`, `:637`, `:1050` | `return null`, `isDeleted: true`, `migratedElement = null`; `:1022` by reading |
| C3: seven groups, one-way calls, no loops | confirmed | library → all steps → one element → arrow links, and all steps → labels and frames | every name used inside every top-level declaration |
| C3: app state and version bump are isolated | confirmed | no links in or out in the same list | same |
| C4: tab sync does not repair | confirmed | `app:608-620` passes stored data straight to `updateScene` | call search, then reading |
| C4: tab sync returns early in tests | confirmed | `app:599` | `kind: if_statement` |
| C5: one extra raw reader of the drawing | confirmed | `ExcalidrawPlusIframeExport.tsx:179-184`. `localStorage:78` also reads the text, but only to measure its size | `git grep getItem`, no ast-grep |
| C6: one caller of the autosave | confirmed | `app:735` | `LocalData.save($$$A)` |
| C7: `transform.ts` builds through the factories | confirmed | 13 calls to typed factories, `transform.ts:335-854` | `kind: call_expression`, name `new…Element` |
| C7: both sources share `DEFAULT_ELEMENT_PROPS` | confirmed | `restore:516-525`, `newElement.ts:97-113` | `kind: member_expression` |
| C3: 164 pull requests, 26 this year | confirmed | 166 commits with 164 distinct numbers; 26 commits since 2026-01-01 | `git log --follow`, no ast-grep |

**Result:** 15 confirmed, 1 refined, 0 refuted. Nothing found here undermines the position of a ranked candidate.

**Not covered:** ast-grep sees structure, not behaviour or intent. The lost drawings and the unprotected rules were shown by running code. The intent verdicts rest on history.

## Follow-up from planning (2026-12-29)

- **Unprotected rules: 53, not 11.** Planning broke 61 more rules in `restore.ts` and the tests noticed 14. Another 42 changed the result without any test failing, and for 5 no change in the result was seen. The list is in `rules.json`. This raises the cost of C3 to medium, mostly for tests.
- **Open question 4 is answered: no.** The self-bound elbow repair cannot be reached, because such an arrow is always treated as extremely large first.
- **Open upstream work on C1:** `#json=`, `#url=` and blocked storage are covered by open pull requests. None was found for a saved drawing that cannot be read, or for one shared load result.
