# Project guide: Excalidraw in plain words

Companion to `repo-map.md`. The map ranks areas from history and imports; this guide explains them from reading the code at 65d0ecd90.

## Two products in one repo

- The editor, `packages/excalidraw`: an npm package other companies embed. Its public functions are a contract with code outside this repo.
- excalidraw.com, `excalidraw-app`: the website around the editor. Adds collaboration, encryption, sharing and browser autosave.

## Parts

| Part | Job |
| --- | --- |
| `packages/common`, `packages/math` | Shared helpers and geometry |
| `packages/element` | Shapes: data, resizing, arrow binding, hit detection |
| `packages/history` | Change tracking for undo and redo |
| `packages/sloppy` | Hand-drawn style, ported from roughjs |
| `packages/excalidraw` | UI, tools, rendering, files, export |
| `excalidraw-app` | The website |

Lower layers never import the editor at runtime. A drawing is a list of elements (plain data); the canvas is a picture of that list.

## Arrow binding

An arrow end can attach to a shape and follow it. The link is stored on both sides, so every move, resize, copy, delete, undo and remote edit has to keep them in sync.

## Why export was chosen for deeper research

- `configExportDimension` (`packages/excalidraw/scene/export.ts`) restores elements, loads fonts, resolves theme and background, and computes the size, in about 320 lines.
- `getExportSize` in the same file repeats the size arithmetic for the dialog, by its own comment.
- A test already compares the two for simple cases, so the bigger gain is making the size rules testable on their own. See `context/changes/export-flow-analysis/research.md`.
- Hypothesis to test in research: extract one pure size calculation used by both, with no public API change.

Export is the best fit for the time available, not the largest problem in the repo. Arrows hurt more but sit in a 15-file import cycle; `App.tsx` is too large for this window; frames and embeds have no single clear refactor yet.
