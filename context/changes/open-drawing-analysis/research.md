---
date: 2026-12-29T14:47:17+01:00
researcher: Claude Code (Opus 5.6) with three sub-agents
git_commit: 7eeae59aea1d891ad9d11f46a05d30506382fdeb
branch: architect/excalidraw-fresh
repository: excalidraw (fork)
topic: "How a saved drawing is opened, repaired, shown and written back"
tags: [research, codebase, persistence, restore, local-storage, share-links]
status: complete
last_updated: 2026-12-29
last_updated_by: Claude Code (Opus 5.6)
last_updated_note: "Structural claims checked with ast-grep 0.51.4 and git grep; debts 2, 3 and 4 refined"
---

# Research: how a saved drawing is opened, repaired and shown

## Research question

What happens, end to end, when a saved drawing is opened from a file, browser storage or a link? What is tested, and what has to change together? The goal comes from `context/map/repo-map.md`, where persistence is on the watch list. The owner chose it for its value to users and because it should be low risk to change.

**How to read this**

- **[E]** evidence: read in the code or counted by a command
- **[R]** evidence: reproduced by running the real code in a temporary test, since deleted
- **[I]** inference
- **[U]** unknown

**Short paths**

| Short | File |
| --- | --- |
| `app` | `excalidraw-app/App.tsx` |
| `editor` | `packages/excalidraw/components/App.tsx` |
| `restore`, `blob`, `json`, `validate` | `packages/excalidraw/data/*.ts` |
| `backend` | `excalidraw-app/data/index.ts` |
| `LocalData`, `localStorage`, `tabSync` | `excalidraw-app/data/*.ts` |

## Summary

1. Files, browser storage and links all pass through one repair step, `restoreElements`. Syncing from another tab skips it. [E]
2. **Three failures while opening replace the stored drawing with an empty one:** a failed `#url=` link, a failed `#json=` link after the user agrees to replace, and unreadable browser storage. [R]
3. Elements the editor cannot understand are dropped without telling the user, and the next autosave makes that permanent. [R]
4. The normal path is tested, but none of the three failures above is. [E]
5. The repair code is shared with live collaboration, image export and the library. The app-side loading code is not. "Low risk to change" therefore fits the second much better than the first. [I]

## Feature overview

Opening a drawing means turning stored text into a scene the editor can trust. The text can come from a file, from the browser's own storage, or from a link. It may be years old, damaged, or written by a newer version. `restoreElements` fills in missing values, converts old formats, repairs links between elements, and drops what it cannot use. The editor then shows the result, and autosave writes it back to browser storage about 300 ms after a change.

```mermaid
flowchart TD
  A["Menu or Ctrl+O: actionLoadScene"] --> P["loadSceneOrLibraryFromBlob"]
  B["Drop a file"] --> P
  Q["launchQueue"] --> P
  U["#url= link"] --> P
  P --> R1["restoreElements and restoreAppState"]
  C["App start: importFromLocalStorage"] --> I["app initializeScene"]
  S["#json= link: importFromBackend"] --> I
  I --> R2["restore in app, version bump for json"]
  R1 -->|url, app start| D["initialData promise"]
  R2 -->|app start| D
  D --> R3["editor initializeScene: restore again"]
  R2 -->|hash change| H["restore again, then updateScene"]
  R1 -->|url, hash change| H
  T["Other tab: syncData, no restore"] --> X["updateScene"]
  R1 -->|file| Y["syncActionResult"]
  R3 --> Y
  H --> Z["Scene.replaceAllElements"]
  X --> Z
  Y --> Z
  Z --> O["onChange, unless isLoading"]
  O --> V["LocalData.save: 300 ms debounce"]
  V --> L["localStorage: elements, appState, version"]
  L --> M["IndexedDB: image files"]
  Z --> F["Save to file: serializeAsJSON"]
```

### Path 1: app start from browser storage [E]

| # | Step | Where | What happens to the data |
| --- | --- | --- | --- |
| 1 | `importFromLocalStorage` | `localStorage:37` | Parses elements and app state separately. Unreadable elements become `[]` (`:49-56`) |
| 2 | app `initializeScene` | `app:218`, restore at `:244-248` | First repair |
| 3 | `loadImages` | `app:480`, called at `:567` | Reads images from IndexedDB, then deletes unused ones older than a day (`:552`) |
| 4 | editor `initializeScene` | `editor:3689`, restore at `:3742-3746` | Second repair of the same data |
| 5 | `syncActionResult` | `editor:3241`, called at `:3821` | Puts the scene on screen. History has just been cleared, so this cannot be undone |

### Path 2: opening a file [E]

| # | Step | Where | What happens to the data |
| --- | --- | --- | --- |
| 1 | `actionLoadScene` | `packages/excalidraw/actions/actionExport.tsx:434` | Asks before replacing a non-empty canvas |
| 2 | `loadFromJSON` → `loadFromBlob` | `json:97`, `blob:203` | File picker, no extension filter |
| 3 | `loadSceneOrLibraryFromBlob` | `blob:143` | Reads text, or the scene hidden in a PNG or SVG; then `JSON.parse` |
| 4 | `isValidExcalidrawData` | `validate:7` | Checks the type name and that elements is a list. Does not look inside |
| 5 | `restoreElements`, `restoreAppState` | `blob:166`, `:174` | Repair |
| 6 | `syncActionResult` | `editor:3241` | Shows the drawing. Can be undone in this session |

A dropped file uses the same parser through `loadFileToCanvas` (`editor:11168`). It does not ask first; it shows an "undo" message afterwards.

### Path 3: links and other tabs [E]

- **`#json=` link:** asks if a drawing exists, then loads from the server (`app:253-304`, `backend:216`).
- **`#url=` link:** loads first and asks afterwards (`app:306-328`).
- **Link opened in a running tab:** `onHashChange` runs the same code, then `updateScene` (`app:571-596`).
- **Another tab saved something newer:** `syncData` reads storage and calls `updateScene` directly, without repair (`app:598-611`).

### The way back to storage [E]

1. `onChange` fires after each update, except while the editor is loading (`editor:4647`).
2. `LocalData.save` skips hidden tabs and collaboration, then waits (`LocalData:143-172`).
3. `saveDataStateToLocalStorage` writes non-deleted elements, then app state, then a timestamp (`LocalData:73-98`).
4. Images go to IndexedDB afterwards. These writes are separate, not one all-or-nothing save.

### What the repair step does

Order inside `restoreElements` (`restore:999-1191`) [E]:

1. Repair each element: fill defaults, convert old fields. An element that throws is dropped (`:1026-1038`).
2. Mark invisible elements as deleted, if asked (`:1042`). Give duplicate ids a new id (`:1053`).
3. Fix the ordering index of all elements (`:1018`).
4. If `repairBindings` is on, fix frame membership, labels and arrow links (`:1074-1117`).
5. Fix sticky notes, label order, and broken elbow arrows (`:1119-1191`).

It is not a pure function: it creates random ids and timestamps and writes to the console. It did not change its input in a test with frozen data [R, one mixed scene]. It runs without a browser unless text has to be measured again, and no product call site asks for that [E].

## Failures: what the user sees and what is kept

"Checked" says who reproduced it: **main** is this session's own test, **agent** is the trace worker.

| Failure | On screen | Stored drawing | Checked |
| --- | --- | --- | --- |
| `#url=` link cannot be loaded | Error dialog, empty canvas, no question asked | **Replaced by `[]`**, at app start and in a running tab | main, agent |
| `#json=` link cannot be fetched, after "Replace my content" | Alert, empty canvas | **Replaced by `[]`** | main, agent |
| Stored elements are unreadable JSON | Empty canvas, no message | **Replaced by `[]`**; the damaged text is gone | main, agent |
| Element of an unknown type | The rest opens, no message | **That element is removed** | main, agent |
| `#json=` link cannot be decrypted | "Loading" forever, no message | Kept. In a running tab, later edits are not saved | main (kept); agent (edits) |
| Stored list contains `null`, or a line without points | "Loading" forever, no message | Kept | main (the throw); agent (screen) |
| Broken file opened from the menu | "Error: invalid file" | Kept, by reading | not run |
| Storage full | Red "changes will not be saved" banner (`app:1093`) | Previous save stays | not run |

**Why the first two happen [E].** On failure the loader returns no elements: `{}` from `backend:225` and `:254`, or only an error message from `app:318-327`. `restoreElements(undefined)` turns that into `[]`. From there an empty result looks the same as an empty drawing, and autosave stores it.

`editor:4643-4646` contains a guard, with a comment, against a similar accident: saving an empty scene while still loading. It does not cover these cases, because loading has finished by then.

**Known upstream [E, checked 2026-12-29].** Issue #12567 describes the `#json=` case and is open. Open pull requests address parts of this: #12569 and #12592 (`#json=`), #13187 (`#url=`, opened 2026-12-28). None of them is in this branch.

## Test gaps

The full suite was run once with coverage: 187 of 187 product test files passed (3364 tests passed, 47 skipped, 1 todo). [E]

| File                        | Lines | Branches |
| --------------------------- | ----: | -------: |
| `restore.ts`                |   88% |      83% |
| `blob.ts`                   |   72% |      69% |
| `json.ts`                   |   67% |      46% |
| `LocalData.ts`              |   69% |      67% |
| `localStorage.ts`           |   63% |      58% |
| `tabSync.ts`                |   56% |      50% |
| `backend` (`data/index.ts`) |   58% |      56% |

Coverage shows that a line ran, not that a test checked the result.

| Not covered | Where | Why it matters |
| --- | --- | --- |
| Unreadable browser storage | `localStorage:53-56` | Drawing lost |
| Share link and `#url=` loading, success and failure | `app:254-328`, `backend:216-256` | Drawing lost |
| Body of `saveAsJSON`, and keeping images in the file | `json:41-42`, `:73-95` | Writes the user's file |
| Storage full, last save on closing the tab | `LocalData:100-120`, `app:664-716` | Last edits lost |
| Images loaded or cleaned up after a reload | `LocalData:57-68`, `:179-210` | Images missing |
| Old arrow format (binding v1 → v2) | `restore:420-474` | Arrows in old files detach or move |
| Missing frame, missing arrow target, both elbow-arrow fixes | `restore:930-940`, `:1107-1115`, `:1131-1187` | Broken links stay |
| Broken file; successful open from the menu | `blob:194-200`, `actionExport.tsx:469-481` | Main "Open" command |
| Sync from another tab | `app:599-601` returns early in tests | Cannot be reached by the suite as written |

**What the tests do not prove [E]**

- No test saves a drawing, opens it through the real file path and compares the whole result. The nearest compares one rectangle and skips the file code (`packages/excalidraw/tests/data/restore.test.ts:64-95`).
- No app test checks that the stored drawing survives a failed open. A helper for starting a test with a stored drawing exists (`localStorageData` in `packages/excalidraw/tests/test-utils.ts:53-65`), but no test uses it. [E, git grep]
- Real old files are used, but each holds one text element. None has arrows, frames, labels or images.
- "should strip arrow binding if repair throws" (`restore.test.ts:1382`) never reaches the code that handles a throw.

## Blast radius

### Two parts with very different reach

|  | App-side loading | Shared repair |
| --- | --- | --- |
| **Code** | `app` `initializeScene`, `backend`, `localStorage`, `LocalData` | `restore.ts` |
| **Used by** | excalidraw.com only | Files, app start, paste, library, image export, collaboration |
| **Public npm API** | no | yes: `restoreElements`, `restoreAppState`, `restoreElement`, `restoreLibraryItems` (`packages/excalidraw/index.tsx:441-444`) |
| **If it changes** | One app is affected | Host apps may notice; how many is [U] |

`restoreElements` has 14 product call sites and 1 in an example. `restoreAppState` has 7. No product call passes `refreshDimensions`. [E, ast-grep]

| `restoreElements` call | Repairs links | Deletes invisible |
| --- | --- | --- |
| `app:244`, `app:270`, `blob:166`, `editor:3742` | yes | yes |
| `app:587` (link in a running tab) | yes | no |
| `editor:4769` (paste), `scene/export.ts:1346`, `firebase.ts:265` | no | yes |
| `scene/export.ts:1549`, `:1640`, `firebase.ts:222`, `:244`, `Collab.tsx:1078`, `restore:1437` | no | no |

### What changes together

| When | Files | How we know |
| --- | --- | --- |
| **A repair rule changes** | `restore.ts`, `restore.test.ts` and its snapshot | co-change: the test in 13 of `restore.ts`'s 25 commits |
| **An element type or property is added** | also element `types.ts`, `newElement.ts`, `tests/fixtures/elementFixture.ts`, `tests/helpers/api.ts` | four feature commits: #12064, #12849, #12060, #11507. The fixture was not in #11507 |
| **An app state key is added** | `types.ts`, `appState.ts`, `editor` | co-change: `types.ts` in 14 and `editor` in 12 of 15 commits |
| **The browser storage format changes** | `localStorage.ts`, `LocalData.ts`, `ExcalidrawPlusIframeExport.tsx:54-62`, which reads the raw text itself | static reading; history shows too few commits |
| **The file format changes** | `json.ts`, `blob.ts`, `validate.ts`, `data/types.ts`, docs `json-schema.mdx` | static reading |
| **Versions or deletion rules change** | `Collab.tsx`, `firebase.ts`, `reconcile.ts` | call sites |

- **Hidden link:** `restore.ts` and `packages/element/src/transform.ts` both build complete elements and change together, but neither imports the other. [E]
- **Generated code:** none found in this flow. Test snapshots are the only regenerated files. [I]
- **Migrations:** there is no migration list for elements. Old formats are recognised by their shape: `restore.ts` holds 16 conversions of old formats and 5 repairs of damaged data (listed under debt 4). The file's `version` is written (`json:55`) but not read when a drawing is opened; only library files check theirs (`validate:25`). [E]

## Technical debt

Ordered by what it can cost the user.

### 1. A failed load looks like an empty drawing [R]

`importFromBackend`, the `#url=` branch and `importFromLocalStorage` have no way to say "this failed". They return nothing, which is repaired into `[]`, shown and autosaved. The user loses a drawing that was fine a second earlier. After a failed `#url=` start or unreadable storage, `loadImages` also runs its clean-up with an empty list, which removes images not used for over a day (`app:552`, `LocalData:54-68`) [E, not run].

**Where:** `backend:216-256`, `app:234-328`, `localStorage:37-74`. **Tests:** none.

### 2. Dropped elements are silent [R]

An unknown type returns `null` without a log (`restore:800-804`). An element that throws goes only to the console (`:1035-1038`). Tests confirm the dropping as intended behaviour (`restore.test.ts:130`, `:684`), but nothing counts the losses or tells the user. Neither `restore.ts` nor `blob.ts` contains a toast, an alert or an `errorMessage` [E, ast-grep and grep both give zero]. After autosave or Ctrl+S the elements are gone for good.

The comment at `:800` says a missing element type will be caught. It is not: adding a new type gives 8 compiler errors, none in `restore.ts` [E, compiler run].

### 3. One bad element can block the whole drawing [R]

Repair of each element is protected by `try/catch`, but the size check that follows is outside it and looks at the original, unrepaired element (`restore:1042-1043`) [E, ast-grep]. Of the 14 product callers, only `blob:166` calls `restoreElements` directly inside a `try`. A line without points is repaired, then crashes the whole call. A `null` in the list also crashes it, with or without that check. The user sees "Loading" forever. A related gap: `backend:249` returns a promise without `await`, so a decryption error skips the message meant for it.

### 4. `restore.ts` has several jobs in 1,476 lines [E]

| Job | Main functions | Lines |
| --- | --- | --: |
| Defaults and old formats, per element | `restoreElement` (14 element cases), `restoreElementWithProperties` | 229 + 90 |
| Arrow links | `repairBinding` | 131 |
| Labels, frames, sticky notes | `repairContainerElement`, `repairBoundElement`, `repairBoundTextElementOrder`, `repairFrameMembership`, `restoreStickyNotes` | 41 + 33 + 21 + 12 + 47 |
| Running all steps, plus elbow-arrow fixes written inline | `restoreElements` | 193 |
| App state | `restoreAppState` | 124 |
| Library | `restoreLibraryItems` | 35 |

The conversions are mixed into the defaults and carry no version, so nobody can tell which are still needed.

- **16 old formats:** `font` (`:598`), `draw` (`:665`), `boundElementIds` (`:544-545`), `strokeSharpness` (`:535`), `moveMidPointsWithElement` (`:572`), `rawText` (`:594`), `selection` elements (`:1022`), missing line height (`:344`), sticky `maxHeight` (`:790`), arrow binding v1 (`:403`), old arrowheads (`:666`, `:707`), `isSidebarDocked` (`:1246`), stroke width (`:1377`), numeric zoom (`:1407`), sidebar as text (`:1417`), library items as lists (`:1449`).
- **5 repairs of damaged data:** oversized lines (`:137`), invalid points (`:164`), order index (`:1018`), duplicate ids (`:1053`), broken elbow arrows (`:1129`, `:1149`).

Two of the conversions do not work [R]:

- **Old `font` field:** it is not removed after conversion. If the text is later resized from 20 to 40, the next restore sets it back to 20.
- **Old `isSidebarDocked`:** the converted value is overwritten by a default a few lines later (`restore:1325-1350`).

Whether files with these fields are still in use is [U].

### 5. The same data is repaired twice, or not at all [E]

App start repairs in `app:244` and again in `editor:3742`. Sync from another tab does not repair (`app:608-611`). Each caller picks its own options, and one path (`app:587`) differs from its siblings for no stated reason.

### 6. Stale documentation [E]

`dev-docs/docs/@excalidraw/excalidraw/api/utils/restore.mdx` still describes `restore()` and `normalizeIndices`, removed in #10597.

## Architecture insights

- **Lenient by design:** unknown _properties_ are kept for forward compatibility (`restore:559-561`), but unknown _element types_ are not. [E]
- **`version` has two meanings:** the file's format number, which is not read for drawings, and each element's edit counter, which collaboration relies on. [E]
- **The most serious gaps are at the edges:** the repair core is the best-tested file here, while the loading code around it is where drawings get lost. [I]

## Historical context

There is no earlier change folder on this branch. From `context/map/repo-map.md`:

- "10 of its 11 narrow commits are fixes": consistent with what was found here.
- "About 11 lost drawing reports, causes unknown": debt 1 is **one possible** cause. No report was matched to it. [U]

## Code references

- `excalidraw-app/App.tsx:218`: decides where the drawing comes from
- `excalidraw-app/data/index.ts:216`: loads a `#json=` link
- `excalidraw-app/data/localStorage.ts:37`: reads the stored drawing
- `excalidraw-app/data/LocalData.ts:73`: writes the stored drawing
- `packages/excalidraw/data/blob.ts:143`: parses a file
- `packages/excalidraw/data/restore.ts:999`: repairs elements
- `packages/excalidraw/components/App.tsx:3689`: loads the first scene into the editor

## Open questions

1. How often do these failures happen to real users? Sentry data is not visible here.
2. Do host apps depend on the current silent dropping or on the exact option defaults?
3. Which old formats are still in circulation?
4. Can two open tabs overwrite each other? Reading suggests the last writer wins, but tab sync is switched off in tests, so it was not run. [I]
5. How do real browsers behave when storage is blocked or full? Tests ran in jsdom, a simulated browser.

## How this was checked

- Three sub-agents worked on trace, tests and blast radius. The main session read the core files itself.
- The main session reproduced debts 1–3 and both broken conversions in temporary tests, all deleted afterwards. An early version of the `#url=` test wrongly showed the drawing as safe, because one long wait held back the autosave. Shorter waits showed the loss, at app start and in a running tab.
- Structural claims were checked with ast-grep, each beside a plain `git grep`; see the next section.

## Structural check with ast-grep

ast-grep searches code by its structure instead of its text, so comments, type declarations and definitions are not counted as calls. Version 0.51.4, run from npm's cache; nothing was added to the project. Searched: `packages`, `excalidraw-app`, `examples`. Counts exclude tests.

| Claim | Pattern or rule | ast-grep | grep | Verdict |
| --- | --- | --: | --: | --- |
| `restoreElements`: 14 product calls and 1 example | `restoreElements($$$A)` | 15 | 15 | confirmed |
| `restoreAppState`: 7 calls | `restoreAppState($$$A)` | 7 | 7 | confirmed |
| Options per call, as in the table above | arguments read from each match | 15 | - | confirmed |
| No product call passes `refreshDimensions` | object key, by rule | 0 calls | 0 calls | confirmed; the only key found is internal (`restore:1120`) |
| `restoreElement` runs inside a `try` | call inside `try_statement` | 1 of 1 | - | confirmed (`restore:1027`) |
| The size check is outside it | call not inside `try_statement` | 1 of 1 | - | confirmed (`restore:1043`) |
| Callers guard against a throw | `restoreElements` inside `try_statement` | 1 of 14 | - | **new**: only `blob:166` |
| Backend failure returns `{}` | `return {}` | 2 | 2 | confirmed (`backend:225`, `:254`) |
| Old-format decryption is not awaited | `return legacy_decodeFromBackend($$$A)` | 1 | 1 | confirmed (`backend:249`); `await` form: 0 in both |
| One place writes the stored drawing | `setItem` with the elements key | 1 | 1 | confirmed (`LocalData:90`) |
| Stored drawing is parsed in two places | `JSON.parse($$$A)` in the app's loading code | 2 of 8 | 2 of 8 | confirmed (`localStorage:52`, `ExcalidrawPlusIframeExport.tsx:54`) |
| Tab sync does not repair | `updateScene` calls in `app` | 6 | 6 | confirmed: `app:611` passes stored data straight on |
| File `version` is not read for drawings | `.version` reads in the loading files | 9 | - | confirmed: 1 is the library check (`validate:25`), 7 are element edit counters, 1 is unrelated |
| Unknown type is dropped without a log | `return null` | `restore:804` | same | confirmed: no `console` call next to it |
| `restore.ts` and `restoreElements` never tell the user | toast, alert, `errorMessage` | 0 | 0 | confirmed for `restore.ts` and `blob.ts` |
| "About 20" old formats | read and listed one by one | - | - | **refined**: 16 old formats and 5 repairs |
| `restore.ts` and `transform.ts` do not import each other | import lines | 0 | 0 | confirmed |

**Refuted:** none of the report's structural claims.

**Two wrong patterns were caught by comparing with grep.** The first `refreshDimensions` pattern returned zero even for code that uses it, so that zero meant nothing; a rule on the object key replaced it. The first `restoreElements` pattern also missed the tests, which write `restore.restoreElements(...)`; a wider rule finds 55 test calls and the same 15 others.

**Out of reach for ast-grep:** what happens at run time (the erased drawings), test coverage, and history. Those rest on the test runs and git evidence above.
