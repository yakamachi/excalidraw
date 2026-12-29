---
change_id: open-drawing-analysis
title: Analyse how a saved drawing is opened, repaired and shown
status: preparing
created: 2026-12-29
updated: 2026-12-29
archived_at: null
---

## Notes

Research how a saved drawing is opened, end to end: from a .excalidraw file or browser storage, through repairing old data, to the drawing on screen. Goal taken from context/map/repo-map.md, where persistence is on the watch list. Chosen by the owner on 2026-12-29 for its value to users and because it should be low risk to change.

### Owner's priorities after reading the research (2026-12-29)

- **Most important: debts 1, 2 and 4** of `research.md`.
- **Debts 1 and 2 are one problem for the owner:** a user who worked on something can no longer open or edit it, and it appears empty without any explanation. The owner would be very annoyed by that. A message saying that loading failed, or that something is no longer supported, would already ease the frustration a lot.
- **Debt 4:** `restore.ts` is a huge piece of code. The owner wants it simplified, with separated concerns and clean code, which should also make it much easier to test.
