---
artifact: repo-map
generated: 2026-12-29
repo_root: .
history_window: 12 months ago..HEAD @ 65d0ecd90 (effective 2026-01-02..2026-12-27, 324 of 332 commits counted)
evidence_sources: git + gh (excalidraw/excalidraw, read-only)
graph_coverage: "TypeScript: compiler API, high confidence for static imports; SCSS: none"
evidence: context/map/evidence/
---

# Project map: Excalidraw

Sources are marked H (`1-history.md`), D (`2-discussion.md`), S (`3-structure.md`) and P (`4-people.md`).

## TL;DR

Excalidraw is a whiteboard for hand-drawn style diagrams. This repository holds two products: the React component published on npm, and the excalidraw.com app built on it.

Three capabilities qualify as risk zones: **arrows** (the most repeated fixes), **selecting and manipulating elements** (the most commits and the widest reach), and **text** (growing fast, with the most old open bugs). They are not separate modules. Their core files belong to one 15-file import loop in `packages/element/src`, and most editor features also pass through one 11,593-line file, `App.tsx`.

Saving and restoring drawings, live collaboration and frames narrowly miss the bar and are on watch. One person wrote 65% of the year's commits. Arrows and collaboration are where another active person has comparable or deeper recent work.

Runtime links between capabilities, counted in file-to-file imports. The diagram shows links of 15 or more; dotted lines are weaker links, kept so that no capability is missing. Shared foundations, used by everything, are left out. (S)

```mermaid
graph LR
  editor_ui[editor-ui] -->|93| interaction
  interaction -->|56| editor_ui
  insert -->|45| editor_ui
  editor_ui -->|36| text
  interaction -->|34| text
  interaction -->|32| arrows
  ai_diagrams[ai-diagrams] -->|30| editor_ui
  insert -->|28| interaction
  text -->|28| editor_ui
  image_export[image-export] -->|24| editor_ui
  collaboration -->|23| editor_ui
  interaction -->|23| history
  editor_ui -->|23| insert
  editor_ui -->|22| embedding_api[embedding-api]
  editor_ui -->|20| arrows
  interaction -->|20| shapes
  text -->|19| interaction
  app_shell[app-shell] -->|18| editor_ui
  editor_ui -->|18| viewport
  arrows -->|16| interaction
  interaction -->|15| frames
  viewport -->|15| editor_ui
  image_export -.->|13| persistence
  collaboration -.->|12| persistence
  app_shell -.->|10| persistence
  interaction -.->|10| rendering
  image_export -.->|8| rendering
```

## Terrain

The capabilities and their criticality are our reading of file names, commit subjects and docs headings, not something the project declares.

**Buzz** is judged relative to the other capabilities: ●●● high, ●● medium, ● low.

- **Change:** commits and trend
- **Fixes:** share of fixes compared with the repo's baseline
- **Friction:** repeat fixes, slow pull requests, open bugs
- **Reach:** how much depends on it at runtime

A fifth signal, planning attention, is empty for every capability: the repo holds no ADRs or plans (D).

| Capability | What it does | Criticality | Change | Fixes | Friction | Reach | Trend | Where it lives |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| **interaction** | select, move, resize, group | high | ●●● | ●● | ●● | ●●● | rising | `components/App*.ts(x)`, `element/src/{selection,collision,bounds}.ts` |
| **arrows** | arrows that stay attached, elbow routing, flowcharts | high | ●● | ●●● | ●●● | ●● | constant | `element/src/{binding,linearElementEditor,elbowArrow}.ts` |
| **text** | typing, wrapping, labels, sticky notes, fonts | high | ●●● | ●● | ●●● | ●● | rising | `wysiwyg/`, `App.text.ts`, `element/src/text*.ts`, `fonts/` |
| persistence | files, browser storage, repairing old data | high | ●● | ●●● | ●● | ●● | constant | `data/restore.ts`, `data/blob.ts`, app `data/LocalData.ts` |
| collaboration | rooms, cursors, merging, share links | high | ●● | ● | ●● | ● | December spike | `excalidraw-app/collab/`, `data/reconcile.ts`, `remote*.ts` |
| rendering | draws the canvas | high | ●● | ●● | ●● | ● | constant | `renderer/`, `element/src/renderElement.ts`, `packages/sloppy` |
| image-export | PNG, SVG, export dialog | high | ●● | ●● | ●● | ● | rising in Q4 | `scene/export.ts`, `tiledPng.ts`, `staticSvgScene.ts`, `subset/` |
| shapes | drawing tools, freehand, fill | high | ●● | ● | ● | ●● | rising | `element/src/{shape,newElement}.ts` |
| history | undo and redo | high | ● | ● | ● | ●● | constant, low | `packages/history` |
| embedding-api | npm component: props and exports | high | ●● | ● | ● | unknown (external) | constant | `index.tsx`, `types.ts` |
| frames | group and clip content | medium | ● | ●●● | ●● | ●● | small bursts | `element/src/frame.ts` |
| editor-ui | toolbar, menus, panels, dialogs | medium | ●●● | ● | ●● | ●●● | Q3 peak | `components/`, `actions/`, `css/` |
| insert | paste, images, embeds, library | medium | ●● | ● | ●● | ●● | rising in Q4 | `clipboard.ts`, `data/library.ts`, `embeddable.ts` |
| viewport | zoom, pan, minimap | medium | ●● | ● | ● | ● | Q3 spike | `App.viewport.ts`, `actionCanvas.tsx`, `Minimap/` |
| ai-diagrams | text-to-diagram, Mermaid | medium | ● | ●● | ● | ● | two bursts | `components/TTDDialog/`, `mermaid.ts` |
| app-shell | wires up excalidraw.com | medium | ● | ● | ● | ● | low | `excalidraw-app/App.tsx` |

Paths without a package are in `packages/excalidraw/`; `element/src/` is `packages/element/src/`.

- **Shared foundations** (`packages/common`, `packages/math`, element types, translations): 8.7% of changes, used by all other capabilities.
- **Infrastructure** (CI, build, release): 2.9%, in bursts.
- **Docs:** 2.1%, mostly the changelog.
- **Coverage:** no counted change is unmapped. The three buckets above hold 13.7%.

**Where folders and capabilities disagree** (S)

- One capability spans many folders. Text lives in `wysiwyg/`, `components/`, `actions/`, `fonts/` and `packages/element`.
- One file serves many capabilities. `App.tsx` is in 38% of all counted commits, for every kind of topic. It is counted under interaction; without it, interaction still has 108 commits.
- `types.ts` is both the public type file and the editor's internal one.

## Real couplings

| Coupling | How we know | Kind |
| --- | --- | --- |
| 15 files in `element/src` import each other in a loop, across arrows, text, interaction, shapes, frames, history and viewport. 208 of 640 files are in it or can reach it | runtime graph; the same 15 files are the exception list for `import/no-cycle` in `.eslintrc.json` | real, known debt. Lint blocks new files, but not more links among the 15 |
| Every element change passes arrow code: `mutateElement.ts` imports `elbowArrow.ts` | runtime graph | real |
| Undo knows the rules of arrows and text: `delta.ts` uses binding and label code | runtime graph | real |
| 107 files use the `App` object they are handed, with 1,494 accesses | type-aware scan. A plain import graph hides this | real: the `App.*.ts` files split the text of `App.tsx`, not its dependencies |
| arrows + interaction: 46 shared commits (22 without `App.tsx`, `types.ts` and tests) | co-change and graph | real |
| arrows + persistence: 8 shared commits; `restore.ts` repairs broken arrow data | co-change and subjects | real: arrow defects reach saved files (inference) |
| collaboration + app-shell: 8 shared commits, 57% of the smaller side | co-change | real |
| editor-ui + viewport: 23 shared commits, 72% of the smaller side | co-change | real: zoom controls |
| excalidraw.com skips the public API: 77 of its 90 links into the package go to inner files | runtime graph | real: the app is not a full test of the npm API |
| Canvas and SVG drawing may be kept in step by hand; image-export + rendering share only 7 commits | co-change | **open question** |
| embedding-api + interaction: 68 shared commits, only 5 without `App.tsx`, `types.ts` and tests | co-change | artefact of two shared files |
| `en.json`, `CHANGELOG.md`, `actions/register.ts`, `icons.tsx` | co-change and graph | mechanical: catalogs and registries |

## Risk zones

The bar is high criticality with at least two independent high signals, or medium criticality with three. The 15-file loop touches all three zones, so it is one shared cause and does not qualify any of them.

### 1. Arrows and binding

**Why:** arrows get fixed, then fixed again, and a mistake can crash the editor or damage a saved drawing.

- **Fixes (H):** 54% of its commits are fixes, against 36% across all capabilities. About 45 of the year's 168 fixes (27%) concern arrows, in every quarter.
- **Friction (D):** four of the six slowest merged pull requests are about arrows; #10753 took 229 days and needed a follow-up the next day. There are 20 old open bugs. Two reports of a crash or blank canvas are open (#11701, #12650).
- **Independence:** the repeat fixes in `binding.ts` (8 of 18 came within 7 days of the previous one) are the fix signal seen again and are not counted twice. Slow reviews and user reports stand on their own.
- **Files:** `packages/element/src/binding.ts`, `linearElementEditor.ts`, `elbowArrow.ts`, `arrows/focus.ts`, and `packages/excalidraw/actions/actionFinalize.tsx`

### 2. Selecting and manipulating elements

**Why:** this is the centre of the editor. Almost every feature change passes through it, and a mistake shows up elsewhere.

- **Change (H):** 165 commits, the most of any capability, and rising. Without `App.tsx` it still has 108.
- **Reach (S):** 16 of the 17 other groups depend on it, and 153 files import it directly. This holds without `App.tsx`.
- **Independence:** both signals survive removing `App.tsx`, so they do not come from that one file.
- **Not a signal:** its fix share is at the repo's baseline. It is busy, not unusually broken.
- **Files:** `packages/excalidraw/components/App.tsx`, `App.selectionTool.ts`, `App.selection.ts`, and `packages/element/src/bounds.ts`, `collision.ts`, `selection.ts`

### 3. Text

**Why:** new features arrive quickly in an area that already has the longest list of old bugs.

- **Change (H):** its share of commits rose from 14% in Q1 to 22% in Q4: sticky notes, wrapping, auto-resize, extended fonts. One font commit supplies 38 of its 171 changes; the trend is measured in commits, so it does not depend on that.
- **Friction (D):** 25 old open bugs, the most of any capability, and 115 open pull requests, the third most.
- **Review (D):** only 30% of its merged pull requests show a human review on GitHub.
- **Confidence:** weaker than the first two. Open pull requests and issues were matched by title, which is approximate.
- **Files:** `packages/excalidraw/wysiwyg/textWysiwyg.tsx`, `components/App.text.ts`, and `packages/element/src/textElement.ts`, `boundText.ts`, `stickyNote.ts`

### Watch: narrowly below the bar

- **Persistence.** 10 of its 11 narrow commits are fixes, and `restore.ts` is in 25 of 38 commits. Users filed about 11 "lost drawing or images" reports, but their causes are unknown. Only three test files belong to it.
- **Collaboration.** 55 of its 93 changes landed in five December commits, too recent for follow-up fixes to show. In #12567 (open), a share link that fails to load empties the user's drawing.
- **Frames.** 11 of 17 commits are fixes, mostly about which elements belong to a frame. The numbers are small, and only one person does this work.

### Looks hot, is not

- **editor-ui:** the most file changes (598), but its fixes are mostly visual polish and much of its reach is the shared icon file. Many closed pull requests repeat the same small fix.
- **embedding-api:** 101 commits, half of them only through `types.ts`. Low fix share. The effect on outside users is unknown, not zero.
- **"52% of commits are fixes":** a naming habit (`fix(editor):`). Only the distance from the baseline means something.
- **insert:** the most issues (98), but 20 of the open ones just ask to allow another site for embeds.
- **rendering in Q4:** a large part is one commit that copied the roughjs library in.
- **"200 files are affected":** this mostly means "touches the 15-file loop". It does not rank capabilities.

## Whom to ask

**Baseline:** 39 people committed. David Luzar wrote 64.8% of the commits, and 81% in Q4. A high share for them is normal here; only the distance from 65% is a finding. (P)

| Area | Ask | Read first |
| --- | --- | --- |
| Arrows | **Márk Tolmács** (21 of 36 focused commits: binding, elbow arrows); David Luzar for work since the summer | #10753, #12156, #12458 |
| Interaction | David Luzar (selection tool); Márk Tolmács (hit testing) | #12258, #11630, #11550 |
| Text | David Luzar (81% of commits) | #12195, #12638, #12672 |
| Persistence | David Luzar; Márk Tolmács (repairing arrows) | #10597, #10816, #11235 |
| Collaboration | Milos Vetesnik (December traffic work); David Luzar (merging) | #12998, #13014 |
| Frames | David Luzar; no second person | #11250, #12270 |

**Knowledge gap (inference):** undo and redo. Marcel Mraz, its main author in 2024–25, last committed in August 2025, and few focused changes followed.

## First day

1. `packages/element/src/types.ts`: what an element is. Everything else uses these words.
2. `packages/excalidraw/components/App.tsx`: the real core. Skim how a pointer press, move and release are handled; do not read it all.
3. `packages/excalidraw/components/App.selectionTool.ts`: selection logic moved out of `App.tsx`, and an example of how such files still lean on the `App` object.
4. `packages/element/src/binding.ts`: how arrows attach to shapes. The hottest logic file outside `App.tsx`.
5. `packages/excalidraw/wysiwyg/textWysiwyg.tsx`: the on-canvas text editor. Continue with `components/App.text.ts`.
6. `packages/excalidraw/data/restore.ts`: repairs every loaded drawing. It shows which bad data has existed.
7. `packages/history/src/captureUpdate.ts`: small, and used by 53 files. It decides whether a change can be undone.
8. `packages/excalidraw/scene/export.ts`: a contained path from elements to a picture, and part of the public API.

## Limitations

**What the numbers cover**

- **Window:** one year. Seasonal patterns cannot be shown. Q2 was quiet everywhere, so trends use shares.
- **Forge:** all pull requests and issues created in 2026 were fetched. Those without a commit were matched by title; 9% of pull requests and 14% of issues stayed unmatched. The title guess was right for 72% of merged pull requests.
- **Review:** 44% of merged pull requests show a human review. Review outside GitHub is not visible.
- **Graph:** static TypeScript imports only. Actions run through a registry, events, worker messages and 23 dynamic imports are only partly visible. Stylesheets have no graph.
- **Tests:** test files were counted, not coverage. 97 of 187 test files start the whole editor.
- **Agents:** all four evidence agents finished. We spot-checked key claims, not every number.
- **Ratings:** the ●●● levels are judgements over the evidence tables. Text is the closest call.

**What the map does not say**

- How serious a bug is. Only 4 of 640 issues from 2026 carry the `bug` label, and Sentry data is not visible.
- Whether outside users of the npm package break when it changes.
- Who is still on the team, or who formally owns what. There is no `CODEOWNERS` file.
- Anything about the collaboration server, the AI backend, Firebase or Excalidraw+.
- Whether module-level shared state causes bugs with two editors on one page.
- Whether the open security reports #11385–#11389 and #12293 are valid. #11930 is still open, although #12191, merged on 2026-12-27, names it.

**Unknowns worth a focused investigation**

1. What makes arrow data invalid in the first place, if `restore.ts` and `binding.ts` keep repairing it?
2. Do the "lost drawing" reports share a cause, and does any path in this repo overwrite good data?
3. Undo and collaboration share no commits this year. Are they independent, or is a link being missed?
4. Must canvas drawing and SVG export be kept in step by hand, and what checks that they match?
5. Can the 15-file loop be reduced in small steps, starting with `binding.ts` and `elbowArrow.ts`?
