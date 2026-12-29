# Evidence: people

**Scope.** 324 counted commits, 2026-01-02 to 2026-12-27, attributed with `.work/count.py`. The 7 bot commits and 1 mass commit are excluded. A commit counts once for every capability it touches, so per-capability commit counts add up to more than 324. "Last quarter" means 2026Q4, from 1 October.

**Humans in window: 39.** One person appears under two e-mail addresses with the same display name and is already merged. No other duplicate was obvious.

**Baseline: David Luzar wrote 210 of 324 commits (64.8%) and 67.6% of the 2,871 counted file changes.** Every concentration figure below is relative to 64.8%.

**Not attributed: 0%** of changes are unmapped. The catch-all buckets (foundations, platform, docs) hold 13.7% and are not analysed as capabilities.

**How to read authorship.** Upstream squash-merges, so the author is the person who opened the pull request. Reviewers and co-designers do not show, except where a `Co-authored-by` line names them. Of the 114 commits not by David Luzar, 49 name them as co-author, so their involvement is wider than 64.8%.

## Areas

| Areas | Why included |
| --- | --- |
| interaction, arrows, text, shapes, rendering, image-export, persistence, collaboration, history, embedding-api | rated high criticality |
| insert, ai-diagrams, frames, viewport, editor-ui, app-shell | rated medium; editor-ui and interaction are also the two largest by changes |

## Who was active, and when

| Person               | Commits       | Q1  | Q2  | Q3  | Q4  | Last commit |
| -------------------- | ------------- | --- | --- | --- | --- | ----------- |
| David Luzar          | 210           | 50  | 17  | 61  | 82  | 2026-12-22  |
| Márk Tolmács         | 52            | 22  | 12  | 13  | 5   | 2026-12-27  |
| zsviczian            | 10            | 5   | 1   | 1   | 3   | 2026-11-21  |
| Milos Vetesnik       | 7             | 0   | 0   | 0   | 7   | 2026-12-13  |
| Christopher Tangonan | 6             | 3   | 0   | 3   | 0   | 2026-09-03  |
| 34 others            | 39 (1-2 each) | 7   | 11  | 17  | 4   | -           |

- **Evidence:** 8 people committed in Q4: the first four above plus Attila Tóth, Dan Dekker, Juan Fernandez and Arne Rei, with one commit each. David Luzar's share that quarter was 82 of 101 (81%), up from 57% in Q1, 41% in Q2 and 64% in Q3.
- **Evidence:** Márk Tolmács authored less in Q4 but is still involved: 8 commits by other people that quarter name them as co-author, the latest on 2026-12-02.

## People per capability

"Q4" is that person's commits in the last quarter. Counts include brush-by edits from wide commits, so the topics come from commits that were about the capability.

| Capability | Person | Commits (Q4) | Topics | Active |
| --- | --- | --- | --- | --- |
| interaction | David Luzar | 115 (42) | selection tool, box/overlap selection, duplication, moving logic out of `App.tsx` | all year |
|  | Márk Tolmács | 32 (4) | hit testing, collision caching, group selection | all year |
|  | Christopher Tangonan | 4 (0) | bound text during resize and distribute | Jan-Sep |
|  | zsviczian | 4 (2) | frame-drag lag, hand tool | Feb-Nov |
| arrows | Márk Tolmács | 30 (2) | binding, focus points, fixed points, elbow arrows | all year, mostly Q1 (18) |
|  | David Luzar | 30 (15) | elbow routing, flowchart keys, text at arrow ends, rebinding | mostly Q3-Q4 (26) |
|  | Christopher Tangonan | 2 (0) | dragging a label along an arrow | Jul-Sep |
| text | David Luzar | 43 (20) | text editor, auto-resize, wrapping, sticky notes, font picker | all year |
|  | Attila Tóth | 1 (1) | extended font support: one commit, 38 text file changes | Dec |
|  | Christopher Tangonan | 3 (0) | text bound to shapes and arrows | Jan-Sep |
| shapes | David Luzar | 30 (12) | ellipse arcs, bucket fill, autoshape | all year |
|  | Márk Tolmács | 9 (1) | freedraw on the laser-pointer engine, type conversion | Mar-Dec |
|  | Mathias Krafft | 1 (0) | original draw-to-shape feature | Jul |
| rendering | David Luzar | 36 (13) | dark mode, pixel snapping, roughjs vendoring, render overrides | all year |
|  | Márk Tolmács | 11 (2) | static-canvas redraws, battery use | all year |
|  | zsviczian | 5 (1) | SVG inversion, blurry labels in PNG, second-document rendering | Jan-Oct |
|  | Milos Vetesnik | 3 (3) | animating collaborators' changes | Dec |
| image-export | David Luzar | 26 (13) | `exportScene`, tiled PNG, export dialog, export fonts | all year, half in Q4 |
|  | Márk Tolmács | 3 (0) | bounds checks | May-Jun |
|  | KrishhnaT | 1 (0) | arrow labels missing in SVG | Jun |
| persistence | David Luzar | 23 (6) | restore refactor, invalid points, file drop | all year |
|  | Márk Tolmács | 6 (0) | repairing bindings and oversized arrows on restore | Feb-Jul |
|  | Juan Fernandez, Arne Rei | 1 each (1 each) | storage quota errors; line height on restore | Oct |
| collaboration | Milos Vetesnik | 4 (4) | cursor pacing, smaller messages, rejoins, animation; 52% of changes | Dec only |
|  | David Luzar | 13 (6) | reconciliation and restore, follow state, remote selections | all year |
|  | Márk Tolmács | 2 (1) | lazy-loading Firebase | Jul-Oct |
| history | David Luzar | 10 (3) | mostly side effects of other features | all year |
|  | Márk Tolmács | 6 (0) | fractional index validation, deleted bound text | Jan-Jul |
| embedding-api | David Luzar | 75 (22) | state tracking and API hook, UI control props, theme, active tool | all year |
|  | Márk Tolmács | 13 (3) | viewport locking props | all year |
|  | zsviczian | 3 (2) | rendering into another document | Aug-Nov |
| insert | David Luzar | 36 (16) | paste, charts, embeds, crop, library search | all year |
|  | zsviczian | 2 (1) | second-document support (13 insert files) | Aug-Oct |
|  | Márk Tolmács | 2 (2) | hardening of generated iframes | Oct-Dec |
| ai-diagrams | David Luzar | 22 (6) | chat storage and errors, Mermaid upgrades, layout | all year |
|  | Tamas L | 1 (0) | original TextToDiagram v2: 28 files, 20% of changes | Jan only |
|  | Márk Tolmács | 4 (2) | lazy-loading Mermaid, generated iframes | May-Dec |
| frames | David Luzar | 15 (9) | membership, clipping, insertion order | Apr-Dec |
| viewport | David Luzar | 31 (8) | minimap, zoom menu, pan and wheel, status frame | all year |
|  | Márk Tolmács | 3 (0) | viewport locking, scroll animation | Jun-Jul |
| editor-ui | David Luzar | 86 (29) | toolbar, menus, command palette, UI regions | all year |
|  | Márk Tolmács | 13 (4) | binding preferences, actions refactor | all year |
|  | 15 others | 21 (4) | mostly single small fixes | scattered |
| app-shell | David Luzar | 11 (4) | app wiring, 404 pages | all year |
|  | Milos Vetesnik | 3 (3) | wiring for the new collaboration code | Dec |

## Concentration

With 39 humans the team is large enough to compare. The rule used here is **concentrated = at least 80% of commits and at least 15 points above the baseline**. "Focused" keeps only commits touching three or fewer real capabilities, which removes most spillover (rule 12). Its own baseline is 62.3% (147 of 236).

| Capability | Commits | David Luzar | vs 64.8% | Focused share (n) | Reading |
| --- | --- | --- | --- | --- | --- |
| frames | 17 | 88% | +23 | 100% (6) | **concentrated**; small numbers |
| insert | 43 | 84% | +19 | 93% (15) | **concentrated** |
| viewport | 38 | 82% | +17 | 80% (10) | **concentrated**, with a real second author |
| text | 53 | 81% | +16 | 86% (21) | **concentrated** by commits; 64% by changes, because of one large font commit |
| image-export | 35 | 74% | +9 | 67% (12) | near baseline |
| embedding-api | 101 | 74% | +9 | 84% (31) | near baseline overall, high in focused work; 73% of 52 without `types.ts` |
| ai-diagrams | 30 | 73% | +9 | 93% (14) | near baseline overall, high in focused work |
| editor-ui | 120 | 72% | +7 | 68% (56) | near baseline; most open to one-off contributors (17 authors) |
| interaction | 165 | 70% | +5 | 67% (79) | near baseline; 70% of 108 without `App.tsx` |
| app-shell | 17 | 65% | 0 | 83% (6) | at baseline |
| shapes | 48 | 62% | -2 | 62% (13) | at baseline |
| persistence | 38 | 61% | -4 | 42% (12) | spread out |
| rendering | 60 | 60% | -5 | 58% (19) | near baseline |
| collaboration | 22 | 59% | -6 | 71% (7) | two people; 37% by changes |
| history | 21 | 48% | -17 | 29% (7) | below baseline |
| arrows | 71 | 42% | -23 | 31% (36) | **a second expert**: Márk Tolmács wrote 21 of the 36 focused commits |

- **Evidence:** no capability was touched by only one person. In frames, though, the two commits by others were a type change and a bounds clean-up across many files. All frame-specific work was by David Luzar.
- **Inference:** arrows has two experts, but recent work has moved. Márk Tolmács went 18, 4, 6, 2 by quarter and David Luzar 3, 1, 11, 15.
- **Mechanical:** Augusto Xavier appears in most capabilities through one type-narrowing commit (dd8296af1), and Attila Tóth through one font commit (ea74995af). Neither is a sign of broad expertise.
- **Caution:** with fewer than about 20 commits (frames, app-shell, most focused counts), one commit moves the share by 5 points or more.

## Earlier experts with no commits in 2026

This is outside the contract window: a supplement covering 2024-2025 (557 non-bot commits). It uses the same `cap_of`, plus a small path fold for files moved out of `packages/excalidraw` in 2025. Treat the counts as approximate.

| Person | Commits 2024-25 | Last commit | Capabilities where they led or were close to it (commits) |
| --- | --- | --- | --- |
| Marcel Mraz | 56 | 2025-08-21 | history (24 of 58, most of anyone), text and fonts (28 of 68, most), collaboration (14 of 43, most), frames (7 of 17, most), image-export (19 of 80) |
| Ryan Di | 51 | 2025-12-29 | interaction (44 of 241: lasso, resize, crop), viewport (8 of 31), editor-ui (31 of 174), text wrapping (14 of 68) |
| Aakansha Doshi | 48 | 2025-07-08 | interaction (22 of 241), image-export (14 of 80), rendering (13 of 81) |

- **Evidence:** none of the three has a commit in the 2026 window.
- **Inference:** history is the clearest knowledge gap. Its main author stopped in August 2025, only 7 focused commits followed in 2026, and Márk Tolmács, who wrote 4 of those, had none in Q4.

## Agent co-authorship

16 of 324 commits (4.9%) carry an AI co-author line, from 10 people. The human steered each one, so all stay counted.

| Share of commits | Capabilities |
| --- | --- |
| 21% | persistence (8 of 38) |
| 11-14% | history (3/21), rendering (8/60), shapes (6/48), image-export (4/35), text (6/53), arrows (8/71) |
| 6-9% | collaboration (2/22), embedding-api (8/101), viewport (3/38), insert (3/43), ai-diagrams (2/30), interaction (10/165), editor-ui (7/120), app-shell (1/17) |
| 0% | frames (0/17) |

**Mechanical:** the same few wide commits (sticky notes, fonts, draw-to-shape) are counted in many rows. Use of AI without a co-author line is unknown.

## Implications

| Before changing | Ask | Read first |
| --- | --- | --- |
| arrow binding, elbow routing | Márk Tolmács, then David Luzar for recent routing | #10753, #12156, #12458, #12562, #12652 |
| undo/redo, deltas, fractional index | Márk Tolmács or David Luzar; the original author is no longer committing | #11258, #11733; from 2025: #9450, #9571, #9869 |
| live collaboration traffic | Milos Vetesnik; David Luzar for reconciliation | #12878, #12896, #12998, #13014; #10597 |
| frames | David Luzar (no active second person) | #11250, #11257, #12270, #12516 |
| text editing, wrapping | David Luzar | #12082, #12195, #12638, #12672 |
| fonts | David Luzar, Attila Tóth | #11601, #12374 |
| image export | David Luzar | #12347, #12471, #13089, #13091 |
| opening old or damaged files | David Luzar, Márk Tolmács | #10597, #10816, #11235, #11321 |
| public props and API | David Luzar; zsviczian for second-document hosting | #10870, #11605, #11665, #11974, #11997 |
| selection, hit testing | David Luzar; Márk Tolmács for hit tests | #11053, #11550, #11630, #12258 |
| text-to-diagram, Mermaid | David Luzar | #10530, #10662, #12480, #12481 |
| paste, embeds, library | David Luzar | #12197, #12712, #12173, #12191 |
| canvas drawing and caching | David Luzar, Márk Tolmács | #12063, #12593, #12832 |

**Inference:** David Luzar is the default contact almost everywhere, so their review time is the likely bottleneck. Arrows and collaboration are where another active person has comparable or deeper recent work.

## Unknowns

- **Who is still on the team.** Git shows only who committed. A stop in commits may mean leave, a role change, private work or departure.
- **Formal ownership.** There is no `CODEOWNERS` file in the root or `.github`, and no `.mailmap`.
- **Who reviews.** Pull request reviews were not checked here.
- **Work outside this repo**, such as the collaboration server, the AI backend and Excalidraw+.
- **Other duplicate identities** under different display names.

## Commands

- `python3 .work/people-raw.py` - authors, periods, co-author lines
- `python3 .work/people-caps.py` - shares, baselines, focused shares, AI share (output in `people-caps.txt`)
- `python3 .work/people-subjects.py` - commit subjects per capability
- `git log 65d0ecd90 --since=2024-01-01 --until=2026-01-01 --name-only`, then `python3 .work/people-prewindow.py`
- `git log 65d0ecd90 --since=2026-01-01 --author=...` - confirms no 2026 commits by the three earlier experts
- `ls` for `CODEOWNERS` and `.mailmap`
