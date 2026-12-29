# Evidence: discussion

Source: gh, read-only, 1,844 PRs and 643 issues opened 2025-12-29..2026-12-29.

## Buzz per capability

`inference`: matched by title keywords; one title can match several rows, and "link", "text" and "frame" are broad words.

| cap | PRs opened | merged | closed unmerged | open | issues | open issues |
| --- | --- | --- | --- | --- | --- | --- |
| image-export | 92 | 17 | 15 | 60 | 29 | 21 |
| files-persistence | 137 | 22 | 18 | 97 | 45 | 34 |
| collaboration | 83 | 8 | 23 | 52 | 26 | 22 |
| arrows-connectors | 169 | 58 | 24 | 87 | 44 | 34 |
| text-fonts | 207 | 40 | 28 | 139 | 81 | 65 |
| library | 21 | 1 | 2 | 18 | 13 | 12 |
| ai-diagrams-charts | 85 | 21 | 12 | 52 | 37 | 29 |
| canvas-rendering | 183 | 38 | 27 | 118 | 74 | 63 |
| embeds-links-frames | 165 | 29 | 16 | 120 | 67 | 57 |
| undo-history | 24 | 3 | 6 | 15 | 6 | 5 |
| shape-editing | 286 | 59 | 41 | 186 | 105 | 86 |
| editor-ui | 330 | 50 | 78 | 202 | 86 | 72 |

## Friction

- Arrow binding hit-test fix #10753 needed a follow-up the next day (#12156).
- Two commits in the window are reverts of product behaviour: the Plus banner (#12735, app shell) and the viewport animation length (#11600, canvas rendering).
- 7 of 11 recent merged export PRs show no submitted review (`gh pr list`, title search "export").

## Debt markers

TODO/FIXME/HACK/XXX per 1000 lines: undo-history 1.7, shared-foundations 0.7, library 0.7, shape-editing 0.5, all others at or below 0.5.

## Mechanical signals

- Open PR counts are high everywhere; most opened PRs are never merged. Treat them as inbound volume, not team friction.

## Unknowns

- Only 17 of 643 issues carry any label, so bug labels are unusable.
- PR comments were not split into human and bot. Sentry data is not visible.
