---
title: Protect the saved drawing
created: 2026-12-29
type: refactor-plan
source: context/domain/domain-distillation.md
head: e1c5e2191
status: owner's decisions recorded 2026-12-29; not implemented
---

# Protect the saved drawing: refactoring plan

`app/` = `excalidraw-app/`. This is a plan only: no product code was changed.

## In short

The browser keeps one saved drawing. Today any failed load can replace it, because "loading failed" and "this drawing is empty" look the same to the code. The plan makes loading say which one happened, and gives one small module the only right to overwrite the saved drawing.

The rule, in the owner's confirmed wording:

> **(A)** A saved drawing is never replaced until the new one has loaded successfully.
> **(B)** Unreadable data is never overwritten without telling the user.

## Which rule, and why this one

Six rules from the domain report, on the prompt's three questions:

| rule | how central | how spread out | enforced today? |
| --- | --- | --- | --- |
| **The saved drawing survives a failed load** (R-01) | Supporting, but the owner's condition for trusting the tool | 6 places in 4 files, plus the editor | **Violated in at least 3 cases** |
| Deleted elements are not in a saved file (R-03) | Supporting | 1 place writes the file | Violated |
| "the server can't read what you draw" (R-07) | Core | 4 encryption points and 1 exception | Kept, except for AI features |
| Frame children survive removing the frame (R-12) | Core | 2 paths | Differs on purpose, per the owner |
| A stored room is changed only by those allowed (R-09) | Core | server rules | No written rule |
| Label and container point at each other (R-18) | Core | several load paths | On some paths |

**Chosen: R-01.** A strict reading would favour a Core rule. The owner chose this one because a tool that loses work cannot be trusted, and it is the only violation that destroys something.

**What weakens the choice.** The README promises only that the app "autosaves to the browser" (`README.md:60`), and the welcome screen warns: "Browser storage can be cleared unexpectedly." (`packages/excalidraw/locales/en.json:663`). That covers the browser deleting data. It does not cover the app overwriting it. How often this happens is unknown.

## Where the rule lives today

| # | place | what it does | problem |
| --- | --- | --- | --- |
| 1 | `app/data/index.ts:223-226`, `:251-255` | A failed share link shows an alert and returns `{}` | Failure looks like an empty drawing |
| 2 | `app/data/index.ts:249` | Returns the old-format decoder without `await` | A wrong key skips the error message; the app stays on "Loading" and the saved drawing is kept |
| 3 | `app/App.tsx:318-326` | A failed `#url=` returns only an error message | Same as 1, and nobody asked the user |
| 4 | `app/data/localStorage.ts:52-59` | Unreadable data is logged and becomes `[]` | The user is told nothing |
| 5 | `app/App.tsx:583-592` | In an open tab, puts whatever came back on the canvas | Trusts 1, 3 and 4 |
| 6 | `app/App.tsx:607-621` | Copies the saved drawing into another open tab | Unreadable data would empty a healthy tab (by reading; this path is switched off in tests, `:599`) |
| 7 | `app/data/LocalData.ts:90-97` | The only writer of the saved drawing | Accepts anything, cannot tell a failure from a real empty drawing |
| 8 | `app/App.tsx:552` | On start, deletes images unused for a day | After a failure the list of used images is empty, so older images go too (by reading) |

**One guard exists.** The editor does not report changes while loading, to avoid overwriting "whatever is in localStorage currently" (`packages/excalidraw/components/App.tsx:4643-4650`). It cannot help here: after a failure, loading counts as finished.

**Why checking for an empty list is not a fix.** Clearing the canvas is a legitimate way to get an empty drawing. Only the loader knows whether it failed, so the loader has to say so.

**Evidence.** Cases 1, 3 and 4 were reproduced in this repository (`context/changes/open-drawing-analysis/research.md:131-137`). Upstream issue #12567 confirms case 1.

## Design

### 1. Loading says what happened

```ts
type LoadResult =
  | { status: "loaded"; scene: LoadedScene } // may be truly empty
  | { status: "failed"; reason: "unreachable" | "unreadable"; message: string };

loadFromShareLink(id, key): Promise<LoadResult>;
loadFromUrl(url): Promise<LoadResult>;
```

Fetching, unscrambling, checking and repairing all happen inside, so an error in any of them becomes `failed`. Data without a list of elements is also `failed`.

### 2. `SavedDrawing`: the only guard

A new module, `app/data/savedDrawing.ts`. It is the only code allowed to write the saved elements.

```ts
type StoredDrawing =
  | { status: "none" }
  | { status: "readable"; scene: LoadedScene }
  | { status: "damaged"; raw: string; usable: LoadedScene | null };
  // usable: the elements that could still be read; null when nothing could

class SavedDrawing {
  read(): StoredDrawing;

  // rule B: runs after the user has chosen; keeps a copy of the damaged
  // text, then allows saving again
  async resolveDamaged(choice: "load-usable" | "start-empty"): Promise<LoadedScene>;

  // the only writer
  save(elements, appState): void;
  //   if damaged and the user has not chosen yet -> throw DamagedDrawingError

  // rule A
  async replaceWith(load: () => Promise<LoadResult>, confirm): Promise<LoadedScene>;
}
```

```text
replaceWith(load, confirm):
  flush the waiting autosave          // or the last strokes are missed
  current = read()
  result  = await load()
  if result failed        -> throw DrawingNotLoadedError(result)   // nothing changed
  if current has elements and not await confirm()
                          -> throw ReplacementDeclinedError         // nothing changed
  return result.scene                 // only now may it be shown and saved
```

- **Named errors stop the operation.** `App.tsx` catches them, shows the message and shows the *saved* drawing.
- **It must show the saved drawing, not what is on the canvas.** Someone may open a link while in a live room. The canvas then holds the room's drawing, and keeping it would save the room over their own.
- **Autosave must not crash the editor.** `LocalData.save` catches `DamagedDrawingError` and saves nothing while the question is open.
- **The user is asked before anything is overwritten.** The message says that part of the saved drawing is damaged and offers:
  - *Load what still works*, only when some elements could be read;
  - *Start with an empty canvas*.

  When the whole text is unreadable, only the second is possible, and the message says so.
- **A copy of the damaged text is kept either way**, in IndexedDB, where images already live. If the copy fails, the user is told before the original is overwritten.

### 3. What stays outside

There is no server to move this check to: the saved drawing lives in the browser by design. `replaceWith` is not a database transaction either. It is safe because nothing is written until loading has succeeded. Elements, settings and images are still saved in separate steps, as today.

## Before and after

| place | before | after |
| --- | --- | --- |
| Share link fails | Alert, empty canvas, saved drawing overwritten | Message, own drawing still there |
| `#url=` fails | Error, empty canvas, saved drawing overwritten | Message, own drawing still there |
| Wrong key in a link | "Loading" forever | Message, own drawing still there |
| Damaged storage | Silent empty canvas, damaged data overwritten | The user is asked: load what still works, or start empty. A copy is kept |
| Another open tab | Could be emptied | Keeps its drawing |
| Old images on start | Could be cleaned up after a failure | Cleaned up only after a successful read |
| Writers of the saved elements | `LocalData.ts`, unguarded | `savedDrawing.ts` only |

## Phases, test first

Each phase starts with failing tests, except the first, which records what already works.

**Phase 1: record today's good behaviour.**
- A share link loads and replaces after consent.
- Declining keeps the drawing.
- Clearing the canvas saves an empty drawing.
- A room link leaves the saved drawing alone.

**Phase 2: loaders report failure.** Tests: server error, no network, wrong key, invalid JSON, missing element list, one element that crashes repair; a valid empty drawing is `loaded`.

**Phase 3: rule A.** Tests, each at app start and in an open tab:
- failed `#json=` and failed `#url=`: the stored text is unchanged and a message is shown;
- a stroke made just before opening the link survives a failure;
- a failed link opened from a live room shows the user's own drawing, and the room's drawing is not saved over it.

**Phase 4: rule B.** Tests:
- unreadable text: the user is asked, and only "start empty" is offered;
- one broken element among good ones: "load what still works" shows the good ones;
- before the user chooses, saving throws `DamagedDrawingError` and the stored text is unchanged;
- after either choice, a copy of the damaged text can still be found;
- if the copy fails, the user is told and nothing is overwritten yet;
- image clean-up does not run before the choice.

**Phase 5: other tabs, and a final check.** The sync path is skipped in tests, so its decision moves into a small function that can be tested alone. Then a manual check in Chrome: offline share link, broken `#url=`, damaged storage, two tabs.

**Done when:**
- all tests above pass, along with the existing suite, `pnpm test:typecheck` and lint;
- a search for writes to `LOCAL_STORAGE_ELEMENTS` in product code finds only `savedDrawing.ts`.

## New names

`SavedDrawing`, `LoadResult`, `DrawingNotLoadedError`, `ReplacementDeclinedError`, `DamagedDrawingError`. The project keeps no contract register. If this is built, "saved drawing" belongs in `glossary.md`.

## Not included

- Elements of an unknown type being dropped (D-06). It is a separate rule, but the owner wants a warning there too, and the question from phase 4 could later cover it.
- "Clear the canvas" on the crash screen, which erases all browser storage (`app/components/TopErrorBoundary.tsx:94`). The user asks for it and sees a warning.
- The export to Excalidraw+, which only reads the saved drawing (`app/ExcalidrawPlusIframeExport.tsx:178`).
- Drag and drop of a file. It replaces without asking, but only after the file has loaded, so it keeps rule A.

## Risks

- `initializeScene` handles start, links and rooms together. Rooms are the easiest thing to break, hence phase 1.
- Three upstream pull requests change the same lines (#12569, #12592, #13187). If this fork later takes upstream changes, expect conflicts.
- New messages need a text in `en.json`; other languages show English until translated.

## Decisions made by the owner (2026-12-29)

| question | decision | reason |
| --- | --- | --- |
| Load first, then ask, for both kinds of link? | Yes | Accepted as recommended: "Replace my content" is offered only when there is something to replace it with |
| Damaged data: set aside automatically, or ask first? | **Ask first.** This overrides the AI's recommendation, which was to set it aside automatically | It mostly shows up when the app is opened, before there is any new work to protect. The user should hear that something went wrong and choose |

Keeping a copy of the damaged text after the choice is an AI addition to the owner's decision.
