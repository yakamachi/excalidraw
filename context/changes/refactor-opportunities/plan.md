# Split `restore.ts` by Job: Implementation Plan

## Overview

`packages/excalidraw/data/restore.ts` repairs every drawing that is opened, pasted, imported or received from another person. It has 1,476 lines and seven jobs. This plan first adds the missing tests, then moves each job into its own file. Nothing changes for users or for code that uses the package.

## Current State Analysis

- **Seven groups, no loops.** Calls between the groups go one way only (`research.md`, C3), so the file can be cut along those lines.
- **Weak tests.** The research found 11 rules that no test protects. Planning found 42 more, after breaking 61 other rules. The plan review added two and split one into start and end. **In total 56 known rules can be broken without any test failing.** There may be more, since not every line was tried.
- **One of the 56 can never run.** The fix for arrows linked twice to the same element (`restore.ts:1149-1187`) needs coordinates above 1,000,000. Such an arrow is wider than 75,000 px, so `handleOversizedLinearElements` (`:137`) replaces it first. This was confirmed by reading and by running five examples. That leaves 55 rules to test.
- **The split was rehearsed** in a throwaway copy. All five moving steps passed the type check, lint and the identical-code check. After the last step all 3,364 tests passed and the main package built with its types. Its code grew by about 1 KB out of 3 MB.

## Desired End State

- `restore.ts` has about 20 lines: re-exports under the old names and one type.
- `packages/excalidraw/data/restore/` has seven files, one per job. The largest has about 550 lines.
- Breaking any of the 55 reachable rules makes the test named after that rule fail, before and after the split.
- Every moved declaration, with its comments, is identical to before. Only the word `export` may be added.

### Key Discoveries:

- Eight product files import from `data/restore`: `packages/excalidraw/index.tsx:445`, `components/App.tsx:274`, `data/blob.ts:29`, `data/library.ts:35`, `scene/export.ts:65`, `excalidraw-app/App.tsx:54`, `collab/Collab.tsx:44`, `data/firebase.ts:8`. None has to change.
- `packages/excalidraw/tests/export.test.tsx:409` replaces `restoreElements` through the entry file. That still worked in the rehearsal.
- `restore.test.ts:45` replaces `isInvisiblySmallElement` for its main group of tests, which hides rules about invisible elements. New tests therefore go into a new file.
- `pnpm test:update` rewrites snapshots automatically, so a snapshot could accept a broken rule.

## What We're NOT Doing

- **No logic changes.** No simplifying, renaming or reordering, and no separating of old formats from default values. That is a possible later change, once the tests exist.
- **No bug fixes.** The old `font` field and `isSidebarDocked` stay broken and are marked with `it.todo`.
- **No removal of the repair that can never run.** It moves unchanged.
- **No fix for lost drawings** (C1) and no report of dropped elements (C2).
- **No claim that every rule in the file is tested.** The goal is the 55 known reachable gaps.
- **No upstream pull request.** Pushes and pull requests inside the fork need the owner's yes each time.

## Implementation Approach

**Tests first, then moves.** The tests protect the behaviour, and the identical-code check protects the moves. Neither is enough alone: today's tests pass even with broken rules, and identical code can still break if it is connected wrongly.

- **First pull request:** Phases 1 and 2, tests only. Useful even if the split never happens.
- **Second pull request:** Phases 3 to 6, one commit per phase.
- **Before Phase 1,** commit this change folder, so that the plan, `rules.json` and the check scripts are in the history. They are part of the first pull request.
- **`npx vitest run` replaces `pnpm test:update`** from `CLAUDE.md` in this plan, because `test:update` could rewrite a snapshot and hide a broken rule.
- **If a move fails a check,** undo that commit. Do not adjust the logic to make the check pass.

## Critical Implementation Details

- **Order of moves:** a new file must never import from `restore.ts`, or lint reports a loop. The phases follow this rule.
- **File and folder with the same name:** `restore.ts` and `restore/` sit side by side. Do not add `restore/index.ts`, because it would be unclear which one `./restore` means.
- **Checking the rules:** `check-rules.mjs` breaks rules in memory, in `restore.ts` or `restore/*.ts`, so it works before and after the split. A rule counts as noticed only if a failing test has the rule's text in its name. A full run takes about 40 seconds.
- **Upstream changes:** do not merge upstream between the end of Phase 2 and the end of Phase 6. If it is needed, merge before Phase 3 and set `<base>` again. Otherwise `check-moves.cjs` reports the merged change as a wrong move.
- **Course files:** `.claude/` contains tests that do not belong to this project, so the full suite runs with `--exclude '.claude/**'`.

## Phase 1: Tests for single elements

### Overview

Write one table row for each unprotected rule that concerns a single element: default values, old formats, sizes and points. No product code changes.

### Changes Required:

#### 1. Rule tables for single elements

**File**: `packages/excalidraw/tests/data/restoreRules.test.ts` (new)

**Intent**: State in plain words what the repair step does to one element, and check it. A failing row must name the broken rule.

**Contract**: Tables with `it.each`, grouped by element kind. Each test name contains the rule's full text from `rules.json`. Pass it with `%s`, because `$rule` shortens long names and `check-rules.mjs` then misses them. Each row has an input and the exact expected fields, checked with `toEqual`, `toMatchObject` or `not.toHaveProperty`. No `toMatchSnapshot` or `toMatchInlineSnapshot`. Tests call only the public `restoreElements`, imported from `../../data/restore`, so they keep working when code moves.

The 30 rules of this phase:

| Id in `rules.json` | Rule |
| --- | --- |
| `oversize-height` | a line that is only too tall is also removed |
| `pressure-default` | an invalid pen pressure becomes 0.5 |
| `freedraw-no-points` | a pen stroke without points becomes an empty stroke |
| `isDeleted-default` | a missing isDeleted becomes false |
| `id-default` | a missing id gets a new one |
| `opacity-zero` | opacity 0 is kept |
| `angle-default` | a missing angle becomes 0 |
| `strokeWidth-default` | a missing stroke width gets the default |
| `roughness-zero` | roughness 0 is kept |
| `negative-size` | a negative size is turned into a positive one |
| `strip-sharpness` | the old strokeSharpness field is removed |
| `strip-boundElementIds` | the old boundElementIds field is removed |
| `strip-rawText` | the old rawText field is removed |
| `autoResize-default` | a missing autoResize becomes true |
| `labelPosition-clamp` | a label position is kept between 0 and 1 |
| `originalText-default` | a missing originalText is filled from text |
| `originalText-kept` | an existing originalText is kept |
| `textAlign-default` | a missing text alignment gets the default |
| `image-status` | a missing image status becomes pending |
| `image-scale` | a missing image scale becomes [1, 1] |
| `line-bindings` | a line never has arrow links |
| `ellipse-arc` | an invalid ellipse arc is cleaned up |
| `sticky-height` | a valid sticky note without base height uses its height and keeps its version |
| `bump-invisible` | a removed invisible element gets a higher version |
| `sticky-max-height` | the old sticky note maxHeight becomes base height |
| `bound-element-ids` | the old boundElementIds become bound elements |
| `stroke-sharpness` | the old round strokeSharpness becomes roundness |
| `line-polygon` | a closed line keeps its polygon setting |
| `image-crop` | an image keeps its crop |
| `frame-name` | a frame keeps its name |

For `sticky-height`, check `version` as well as `baseHeight`. `normalizeStickyNote` fills in the same height when the rule is broken, and only the version number shows the difference. Use a valid note of 100 px or more.

#### 2. Marker for the known `font` bug

**File**: `packages/excalidraw/tests/data/restoreRules.test.ts`

**Intent**: Make the bug visible without calling it correct: a text that still carries the old `font` field loses later font changes when it is opened again.

**Contract**: One `it.todo` that names the expected behaviour. No assertion of today's wrong result.

### Success Criteria:

#### Automated Verification:

- Every broken rule of this phase is noticed: `node context/changes/refactor-opportunities/check-rules.mjs 1`
- Full suite passes: `npx vitest run --exclude '.claude/**'`
- Type check passes: `npx tsc --noEmit`
- Lint passes, including the check for import loops: `npx eslint --max-warnings=0 --ext .ts,.tsx packages/excalidraw/data packages/excalidraw/tests/data`

#### Manual Verification:

- The rule names in the test file make sense to someone who does not know the code

**Implementation Note**: After the automated checks pass, pause for the owner to confirm the manual checks before the next phase.

---

## Phase 2: Tests for arrows, labels, frames, settings and library

### Overview

Do the same for rules that involve several elements, app settings or the library. Then prove the whole safety net by breaking all rules again.

### Changes Required:

#### 1. Rule tables for the rest

**File**: `packages/excalidraw/tests/data/restoreRules.test.ts`

**Intent**: Cover the remaining rules in the same style.

**Contract**: Same rules for writing tests as in Phase 1. Uses `restoreElements` with `repairBindings` and `refreshDimensions` where the rule needs it, `restoreAppState` and `restoreLibraryItems`.

The 25 rules of this phase:

| Id in `rules.json` | Rule |
| --- | --- |
| `elbow-mode-default` | an elbow arrow link without a mode gets orbit |
| `elbow-fixedpoint` | an elbow arrow link point is normalized |
| `v2-no-elementid` | an arrow link without a target id is removed |
| `v2-fixedpoint` | an arrow link point is normalized |
| `arrow-normalize` | arrow points are shifted to start at 0,0 |
| `fixedSegments` | fixed segments need at least 4 points |
| `special-start` | an elbow arrow keeps startIsSpecial |
| `special-end` | an elbow arrow keeps endIsSpecial |
| `container-dedupe` | a label listed twice is kept once |
| `label-angle` | a label takes the angle of its container |
| `refresh-text` | text size is measured again when asked |
| `tool-locked` | the tool lock is kept |
| `tool-last` | the last active tool is cleared |
| `gridSize` | a saved grid size is kept |
| `gridStep` | a saved grid step is kept |
| `editingFrame` | an open frame edit is cleared |
| `legacy-strokewidth-unknown` | an unknown old stroke width gets the default |
| `lib-id` | a library item without id gets one |
| `lib-status` | a library item without status gets the default |
| `lib-empty` | a library item with nothing left is dropped |
| `missing-frame` | an element whose frame does not exist leaves the frame |
| `missing-start-target` | an arrow start link to an element that does not exist is removed |
| `missing-end-target` | an arrow end link to an element that does not exist is removed |
| `arrow-link-v1` | an arrow link in the old format is converted |
| `invalid-elbow` | an unlinked elbow arrow with invalid points is rebuilt |

`self-bound-elbow` is left out, because it can never run (see Current State Analysis).

#### 2. One drawing with everything

**File**: `packages/excalidraw/tests/data/restoreRules.test.ts`

**Intent**: Notice a wrong order of steps, which single-rule tests cannot see.

**Contract**: One mixed drawing: a frame, a rectangle with a rotated label, a sticky note with a label, an arrow between two shapes and an element pointing to a missing frame. Repaired with all options on. Checks ids, order, links, label angle and text size. Repairing the result a second time gives the same values, apart from `version`, `versionNonce` and `updated`.

#### 3. Marker for the known sidebar bug

**File**: `packages/excalidraw/tests/data/restoreRules.test.ts`

**Intent**: Make visible that the old `isSidebarDocked` setting is ignored.

**Contract**: One `it.todo` that names the expected behaviour.

### Success Criteria:

#### Automated Verification:

- All 55 reachable rules are noticed when broken: `node context/changes/refactor-opportunities/check-rules.mjs`
- Full suite passes: `npx vitest run --exclude '.claude/**'`
- Type check passes: `npx tsc --noEmit`
- Lint passes, including the check for import loops: `npx eslint --max-warnings=0 --ext .ts,.tsx packages/excalidraw/data packages/excalidraw/tests/data`
- No product code changed since the plan started: `git diff --stat 7eeae59ae -- packages excalidraw-app` and `git status --short -- packages excalidraw-app` list only the new test file

#### Manual Verification:

- The first pull request in the fork is reviewed, or the owner says to continue without it

**Base commit**: `<base>` in all later phases is `aee917401`, the last commit of this phase.

**Implementation Note**: After the automated checks pass, pause for the owner to confirm the manual checks before the next phase.

---

## Phase 3: Move app settings and version bump

### Overview

Move the two parts that nothing else in the file depends on.

### Changes Required:

#### 1. App settings

**File**: `packages/excalidraw/data/restore/appState.ts` (new), `packages/excalidraw/data/restore.ts`

**Intent**: Put everything that repairs app settings in one file.

**Contract**: Holds `AllowedExcalidrawActiveTools`, `restoreAppState`, the type `RestoredAppState`, and their helpers `getStrokeWidthKey`, `restoreCurrentItemFontFamily`, `coalesceAppStateValue`, `LegacyAppStateMigrations`, `restoreColorTopPicksList`, `restoreFontTopPicks`. `restore.ts` re-exports the first two under the same names. It keeps the type `RestoredDataState` and imports `RestoredAppState` for it.

#### 2. Version bump

**File**: `packages/excalidraw/data/restore/versions.ts` (new), `packages/excalidraw/data/restore.ts`

**Intent**: Give the version bump its own small file.

**Contract**: Holds `bumpElementVersions`. `restore.ts` re-exports it.

### Success Criteria:

#### Automated Verification:

- Every declaration and every name exported by `restore.ts` is the same as before the moves: `node context/changes/refactor-opportunities/check-moves.cjs <base>`
- Full suite passes: `npx vitest run --exclude '.claude/**'`
- Type check passes: `npx tsc --noEmit`
- Lint passes, including the check for import loops: `npx eslint --max-warnings=0 --ext .ts,.tsx packages/excalidraw/data packages/excalidraw/tests/data`
- No saved snapshot changed: `git diff --exit-code <base> -- '*.snap'`
- Only files under `packages/excalidraw/data/restore.ts` and `packages/excalidraw/data/restore/` changed in `packages/` and `excalidraw-app/`: `git diff --stat <base> -- packages excalidraw-app` and `git status --short -- packages excalidraw-app` (new files)

**Implementation Note**: This phase has no manual check. Stop and report if any automated check fails.

---

## Phase 4: Move labels, frames and sticky notes

### Overview

Move the repairs that connect elements to each other.

### Changes Required:

#### 1. Relations between elements

**File**: `packages/excalidraw/data/restore/relations.ts` (new), `packages/excalidraw/data/restore.ts`

**Intent**: Keep the repairs of labels, frames and sticky notes together.

**Contract**: Holds `repairContainerElement`, `repairBoundElement`, `repairBoundTextElementOrder`, `repairFrameMembership`, `restoreStickyNotes`. They become `export` so that `restoreElements` can import them, but `restore.ts` does not re-export them.

### Success Criteria:

#### Automated Verification:

- Every declaration and every name exported by `restore.ts` is the same as before the moves: `node context/changes/refactor-opportunities/check-moves.cjs <base>`
- Full suite passes: `npx vitest run --exclude '.claude/**'`
- Type check passes: `npx tsc --noEmit`
- Lint passes, including the check for import loops: `npx eslint --max-warnings=0 --ext .ts,.tsx packages/excalidraw/data packages/excalidraw/tests/data`
- No saved snapshot changed: `git diff --exit-code <base> -- '*.snap'`
- Only files under `packages/excalidraw/data/restore.ts` and `packages/excalidraw/data/restore/` changed in `packages/` and `excalidraw-app/`: `git diff --stat <base> -- packages excalidraw-app` and `git status --short -- packages excalidraw-app` (new files)

**Implementation Note**: This phase has no manual check. Stop and report if any automated check fails.

---

## Phase 5: Move single-element repair and arrow links

### Overview

The biggest move, about 700 lines. `repairBinding` and the single-element repair go together, because one calls the other.

### Changes Required:

#### 1. Arrow links

**File**: `packages/excalidraw/data/restore/arrowBinding.ts` (new), `packages/excalidraw/data/restore.ts`

**Intent**: Separate the repair of arrow links, including the conversion of the old link format.

**Contract**: Holds `repairBinding`, exported for `element.ts` only.

#### 2. One element

**File**: `packages/excalidraw/data/restore/element.ts` (new), `packages/excalidraw/data/restore.ts`

**Intent**: Put the repair of a single element in one file.

**Contract**: Holds `restoreElement` and its helpers: `MAX_LINEAR_PX`, `handleOversizedLinearElements`, `restoreLinearElementPoints`, `restoreFreedrawPoints`, `ALLOWED_STROKE_VARIABILITIES`, `restoreStrokeVariability`, `restoreFreedrawStrokeOptions`, `getFontFamilyByName`, `restoreFontFamily`, `restoreLineHeight`, `restoreElementWithProperties`. `restore.ts` re-exports `restoreElement`.

### Success Criteria:

#### Automated Verification:

- Every declaration and every name exported by `restore.ts` is the same as before the moves: `node context/changes/refactor-opportunities/check-moves.cjs <base>`
- Full suite passes: `npx vitest run --exclude '.claude/**'`
- Type check passes: `npx tsc --noEmit`
- Lint passes, including the check for import loops: `npx eslint --max-warnings=0 --ext .ts,.tsx packages/excalidraw/data packages/excalidraw/tests/data`
- No saved snapshot changed: `git diff --exit-code <base> -- '*.snap'`
- Only files under `packages/excalidraw/data/restore.ts` and `packages/excalidraw/data/restore/` changed in `packages/` and `excalidraw-app/`: `git diff --stat <base> -- packages excalidraw-app` and `git status --short -- packages excalidraw-app` (new files)

**Implementation Note**: This phase has no manual check. Stop and report if any automated check fails.

---

## Phase 6: Move the main function and library

### Overview

Move the last two parts together, then check the finished result. The library calls `restoreElements`, so moving it alone would create an import loop.

### Changes Required:

#### 1. Main function

**File**: `packages/excalidraw/data/restore/elements.ts` (new), `packages/excalidraw/data/restore.ts`

**Intent**: Give the function that runs all steps in order its own file.

**Contract**: Holds `restoreElements`, including the elbow arrow fixes inside it. The order of steps stays the same. `restore.ts` re-exports it.

#### 2. Library

**File**: `packages/excalidraw/data/restore/library.ts` (new), `packages/excalidraw/data/restore.ts`

**Intent**: Separate library items from drawings.

**Contract**: Holds `restoreLibraryItem` and `restoreLibraryItems`. `restore.ts` re-exports the second one. After this step `restore.ts` holds only re-exports and the type `RestoredDataState`.

### Success Criteria:

#### Automated Verification:

- Every declaration and every name exported by `restore.ts` is the same as before the moves: `node context/changes/refactor-opportunities/check-moves.cjs <base>`
- Full suite passes: `npx vitest run --exclude '.claude/**'`
- Type check passes: `npx tsc --noEmit`
- Lint passes, including the check for import loops: `npx eslint --max-warnings=0 --ext .ts,.tsx packages/excalidraw/data packages/excalidraw/tests/data`
- No saved snapshot changed: `git diff --exit-code <base> -- '*.snap'`
- Only files under `packages/excalidraw/data/restore.ts` and `packages/excalidraw/data/restore/` changed in `packages/` and `excalidraw-app/`: `git diff --stat <base> -- packages excalidraw-app` and `git status --short -- packages excalidraw-app` (new files)
- The published packages still build, with types: `pnpm build:packages`
- All 55 reachable rules are still noticed after the split: `node context/changes/refactor-opportunities/check-rules.mjs`

#### Manual Verification:

- In the running app (`pnpm start`), a drawing with shapes, a label, a linked arrow, a sticky note and an image looks the same after a page reload
- The same drawing saved to a file and opened again looks the same
- A library item can be added, and is still there after a reload

**Implementation Note**: After the automated checks pass, pause for the owner to confirm the manual checks before the next phase.

---

## Testing Strategy

### Unit Tests:

- 55 rules in tables, each with an exact expected result
- Values that look empty but are valid: opacity 0 and roughness 0
- Broken input: missing points, invalid pressure, unknown stroke width, links to elements that do not exist

### Integration Tests:

- One mixed drawing repaired with all options, then repaired again
- The existing full suite, which covers opening files, paste, library, export and collaboration

### Manual Testing Steps:

1. Run `pnpm start` and draw shapes, a label, a linked arrow, a sticky note and an image.
2. Reload the page and compare.
3. Save to a file, clear the canvas, open the file and compare.
4. Add a library item, reload and check that it is still there.

## Performance Considerations

None expected, because the same code runs in the same order.

## Migration Notes

- No saved data changes. Each phase can be undone with `git revert`, starting from the latest.
- **Lasting cost:** upstream changes this file often (26 pull requests in 2026). After the split, each of those changes has to be moved by hand into the right new file.

## References

- Research and ranking: `context/changes/refactor-opportunities/research.md`
- Owner's decisions: `context/changes/refactor-opportunities/change.md`
- Rule list and its check: `context/changes/refactor-opportunities/rules.json`, `check-rules.mjs`, `check-rules.vitest.config.mts`
- Identical-code check: `context/changes/refactor-opportunities/check-moves.cjs`
- Code to split: `packages/excalidraw/data/restore.ts:131-1476`

## Progress

> Convention: `- [ ]` pending, `- [x]` done. Append ` — <commit sha>` when a step lands. Do not rename step titles. See `references/progress-format.md`.

### Phase 1: Tests for single elements

#### Automated

- [x] 1.1 Every broken rule of this phase is noticed: `node context/changes/refactor-opportunities/check-rules.mjs 1` — 617020eb3
- [x] 1.2 Full suite passes: `npx vitest run --exclude '.claude/**'` — 617020eb3
- [x] 1.3 Type check passes: `npx tsc --noEmit` — 617020eb3
- [x] 1.4 Lint passes, including the check for import loops: `npx eslint --max-warnings=0 --ext .ts,.tsx packages/excalidraw/data packages/excalidraw/tests/data` — 617020eb3

#### Manual

- [x] 1.5 The rule names in the test file make sense to someone who does not know the code — 617020eb3

### Phase 2: Tests for arrows, labels, frames, settings and library

#### Automated

- [x] 2.1 All 55 reachable rules are noticed when broken: `node context/changes/refactor-opportunities/check-rules.mjs` — aee917401
- [x] 2.2 Full suite passes: `npx vitest run --exclude '.claude/**'` — aee917401
- [x] 2.3 Type check passes: `npx tsc --noEmit` — aee917401
- [x] 2.4 Lint passes, including the check for import loops: `npx eslint --max-warnings=0 --ext .ts,.tsx packages/excalidraw/data packages/excalidraw/tests/data` — aee917401
- [x] 2.5 No product code changed since the plan started: `git diff --stat 7eeae59ae -- packages excalidraw-app` and `git status --short -- packages excalidraw-app` list only the new test file — aee917401

#### Manual

- [x] 2.6 The first pull request in the fork is reviewed, or the owner says to continue without it — aee917401

### Phase 3: Move app settings and version bump

#### Automated

- [x] 3.1 Every declaration and every name exported by `restore.ts` is the same as before the moves: `node context/changes/refactor-opportunities/check-moves.cjs <base>` — d9abac4ab
- [x] 3.2 Full suite passes: `npx vitest run --exclude '.claude/**'` — d9abac4ab
- [x] 3.3 Type check passes: `npx tsc --noEmit` — d9abac4ab
- [x] 3.4 Lint passes, including the check for import loops: `npx eslint --max-warnings=0 --ext .ts,.tsx packages/excalidraw/data packages/excalidraw/tests/data` — d9abac4ab
- [x] 3.5 No saved snapshot changed: `git diff --exit-code <base> -- '*.snap'` — d9abac4ab
- [x] 3.6 Only files under `packages/excalidraw/data/restore.ts` and `packages/excalidraw/data/restore/` changed in `packages/` and `excalidraw-app/`: `git diff --stat <base> -- packages excalidraw-app` and `git status --short -- packages excalidraw-app` (new files) — d9abac4ab

### Phase 4: Move labels, frames and sticky notes

#### Automated

- [x] 4.1 Every declaration and every name exported by `restore.ts` is the same as before the moves: `node context/changes/refactor-opportunities/check-moves.cjs <base>` — d516b87ba
- [x] 4.2 Full suite passes: `npx vitest run --exclude '.claude/**'` — d516b87ba
- [x] 4.3 Type check passes: `npx tsc --noEmit` — d516b87ba
- [x] 4.4 Lint passes, including the check for import loops: `npx eslint --max-warnings=0 --ext .ts,.tsx packages/excalidraw/data packages/excalidraw/tests/data` — d516b87ba
- [x] 4.5 No saved snapshot changed: `git diff --exit-code <base> -- '*.snap'` — d516b87ba
- [x] 4.6 Only files under `packages/excalidraw/data/restore.ts` and `packages/excalidraw/data/restore/` changed in `packages/` and `excalidraw-app/`: `git diff --stat <base> -- packages excalidraw-app` and `git status --short -- packages excalidraw-app` (new files) — d516b87ba

### Phase 5: Move single-element repair and arrow links

#### Automated

- [x] 5.1 Every declaration and every name exported by `restore.ts` is the same as before the moves: `node context/changes/refactor-opportunities/check-moves.cjs <base>` — 3c2c4bbfb
- [x] 5.2 Full suite passes: `npx vitest run --exclude '.claude/**'` — 3c2c4bbfb
- [x] 5.3 Type check passes: `npx tsc --noEmit` — 3c2c4bbfb
- [x] 5.4 Lint passes, including the check for import loops: `npx eslint --max-warnings=0 --ext .ts,.tsx packages/excalidraw/data packages/excalidraw/tests/data` — 3c2c4bbfb
- [x] 5.5 No saved snapshot changed: `git diff --exit-code <base> -- '*.snap'` — 3c2c4bbfb
- [x] 5.6 Only files under `packages/excalidraw/data/restore.ts` and `packages/excalidraw/data/restore/` changed in `packages/` and `excalidraw-app/`: `git diff --stat <base> -- packages excalidraw-app` and `git status --short -- packages excalidraw-app` (new files) — 3c2c4bbfb

### Phase 6: Move the main function and library

#### Automated

- [x] 6.1 Every declaration and every name exported by `restore.ts` is the same as before the moves: `node context/changes/refactor-opportunities/check-moves.cjs <base>` — 5b43121ed
- [x] 6.2 Full suite passes: `npx vitest run --exclude '.claude/**'` — 5b43121ed
- [x] 6.3 Type check passes: `npx tsc --noEmit` — 5b43121ed
- [x] 6.4 Lint passes, including the check for import loops: `npx eslint --max-warnings=0 --ext .ts,.tsx packages/excalidraw/data packages/excalidraw/tests/data` — 5b43121ed
- [x] 6.5 No saved snapshot changed: `git diff --exit-code <base> -- '*.snap'` — 5b43121ed
- [x] 6.6 Only files under `packages/excalidraw/data/restore.ts` and `packages/excalidraw/data/restore/` changed in `packages/` and `excalidraw-app/`: `git diff --stat <base> -- packages excalidraw-app` and `git status --short -- packages excalidraw-app` (new files) — 5b43121ed
- [x] 6.7 The published packages still build, with types: `pnpm build:packages` — 5b43121ed
- [x] 6.8 All 55 reachable rules are still noticed after the split: `node context/changes/refactor-opportunities/check-rules.mjs` — 5b43121ed

#### Manual

- [x] 6.9 In the running app (`pnpm start`), a drawing with shapes, a label, a linked arrow, a sticky note and an image looks the same after a page reload — 5b43121ed
- [x] 6.10 The same drawing saved to a file and opened again looks the same — 5b43121ed
- [x] 6.11 A library item can be added, and is still there after a reload — 5b43121ed
