---
artifact: repo-map
generated: 2026-12-29
repo_root: .
history_window: 12 months ago..HEAD @ 65d0ecd90 (2026-01-02..2026-12-27)
evidence_sources: git + gh (excalidraw/excalidraw)
graph_coverage: "TypeScript: import extraction with barrel resolution, medium confidence"
evidence: context/map/evidence/
---

# Repo map: Excalidraw

## TL;DR

Excalidraw is a whiteboard: an npm editor library (`packages/excalidraw`) and the excalidraw.com app (`excalidraw-app`) built on it. Lower packages (`common`, `math`, `element`, `history`) never import the editor or the app at runtime. Work centres on shape editing and on one file, `App.tsx`: 11,593 lines, touched by 123 of 322 counted commits. The clearest pain is arrow binding: 54% of its commits are fixes and its files sit in a 15-file import cycle. Image export is not a top risk zone, but it was rewritten between October and December and has a clear boundary. One person wrote 65% of the commits.

```mermaid
graph TB
  app["excalidraw-app"] --> editor["packages/excalidraw"]
  editor --> history["packages/history"]
  editor --> element["packages/element"]
  editor --> common["packages/common, math"]
  history --> element
  element --> common
```

This is a package-level simplification of the import graph. The capability graph is one dense cycle and does not draw usefully.

## Terrain

| Capability | Criticality | Change share | Fix share | Commits Q1→Q4 | Open issues\* | Where |
| --- | --- | --- | --- | --- | --- | --- |
| Shape editing | high: core value, user data | 23.4% | 42% | 27→17→54→60 | 86 | `element/src`, `excalidraw/actions` |
| Editor UI | medium | 14.5% | 34% | 21→7→39→27 | 72 | `excalidraw/components` |
| Editor core | high: everything runs through it | 9.8% | 34% | 30→14→55→42 | n/a | `components/App.tsx`, `types.ts` |
| Canvas rendering | high: core value | 8.0% | 41% | 18→8→29→28 | 63 | `excalidraw/renderer`, `element/src/renderElement.ts` |
| AI, diagrams, charts | medium: external services | 6.0% | 41% | 15→1→4→12 | 29 | `components/TTDDialog` |
| Text and fonts | high: core value | 5.9% | 39% | 11→4→16→20 | 65 | `excalidraw/wysiwyg`, `excalidraw/fonts` |
| Arrows and connectors | high: core value, user data | 5.7% | 54% | 21→6→25→19 | 34 | `element/src/binding.ts` |
| Image export | high: user output, public API | 3.6% | 44% | 6→5→7→14 | 21 | `excalidraw/scene/export.ts` |
| Files and persistence | high: user data | 2.9% | 40% | 8→7→13→17 | 34 | `excalidraw/data` |
| Collaboration | high: user data, public | 2.8% | 24% | 4→0→5→12 | 22 | `excalidraw-app/collab` |
| Embeds, links, frames | high: third-party content | 1.6% | 58% | 1→5→4→14 | 57 | `element/src/embeddable.ts`, `frame.ts` |
| Library | medium | 0.7% | 46% | 3→1→5→4 | 12 | `data/library.ts` |
| Undo history | high: user data | 0.6% | 31% | 6→2→4→4 | 5 | `packages/history` |

\*Matched by title keywords, with overlaps.

The remaining changes are shared foundations 6.9%, platform 3.2%, docs 2.3% and the app shell 1.9%. One file was unmapped.

## Real couplings

- Editor core and shape editing: 80 shared commits (co-change), also linked in the import graph.
- Arrows and shape editing: 37 shared commits, plus direct loops `binding.ts` ↔ `collision.ts`, `linearElementEditor.ts`, `elbowArrow.ts` and `utils.ts`.
- `scene/export.ts` is imported by seven files at runtime: export dialog, save path, library, charts, AI and text-to-diagram.
- Mechanical: `en.json` and `CHANGELOG.md` change with most features.

## Risk zones

1. **Arrows and connectors.** High fix pressure (54%) and wide reach through the 15-file cycle. Lives in `packages/element/src/binding.ts`, `packages/element/src/linearElementEditor.ts`, `packages/element/src/elbowArrow.ts`.
2. **Editor core.** Highest per-file change and used by almost every capability. Lives in `packages/excalidraw/components/App.tsx` and `packages/excalidraw/types.ts`.
3. **Shape editing.** Largest and rising change volume, and the most open issues after overlaps. Lives in `packages/element/src/collision.ts`, `packages/excalidraw/actions/actionProperties.tsx`.
4. **Embeds, links and frames.** Highest fix share (58%, 8 of 14 fixes cross-cutting) and rising in Q4. Small sample: 24 commits. Lives in `packages/element/src/frame.ts`, `packages/element/src/embeddable.ts`.

**Watch:** text and fonts (rising, 65 open issues, most concentrated authorship); image export (rising after the rewrite, most sampled PRs merged without a review).

**Looks hot, is not:** `en.json`, `CHANGELOG.md`, `icons.tsx`, the pnpm migration, and the high count of open outside PRs.

## Whom to ask

- Arrows: Márk Tolmács (42%), David Luzar (42%).
- Editor core, shape editing: David Luzar (72%, 69%), Márk Tolmács (17% each).
- Frames and embeds, export: David Luzar (79%, 72%).

Baseline: David Luzar wrote 65% of all counted commits.

## First day

1. `packages/excalidraw/index.tsx`: the public API.
2. `packages/excalidraw/components/App.tsx`: skim the structure only.
3. `packages/element/src/types.ts`: the data model.
4. `packages/excalidraw/actions/manager.tsx`: how commands run.
5. `packages/element/src/binding.ts`: the hardest area.
6. `packages/excalidraw/scene/export.ts`: the export entry point, `exportScene`.
7. `packages/excalidraw/renderer/staticScene.ts`: canvas drawing.

## Limitations

- One year of history. Issue and PR attribution uses title keywords.
- The import graph misses the action registry, Jotai wiring and npm consumers of the library.
- Capability boundaries are inferred. Shape editing is broad and absorbs general `element` code.
- PR comments were not split into human and bot, bug labels are barely used, and Sentry data is not visible.
- Pairs that should change together but do not are unknown, as are current team membership and ownership.
- No tests were run and dependencies were not installed.
