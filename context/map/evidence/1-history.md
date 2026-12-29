# Evidence: history

- Window: 2026-01-02..2026-12-27, head `65d0ecd90`. Buckets: quarters (Q4 not quite complete).
- 332 commits in window, **324 counted** (2,871 file changes). Excluded: 7 translation-bot commits, 1 mass move to pnpm (`30a4c631a`).
- Commits per quarter: Q1 87, Q2 41, Q3 95, Q4 101. **Q2 was quiet for the whole repo**, so trends below use the share of the quarter's commits.
- Attribution: `.work/count.py`. A commit counts once for every capability it touches, so commit columns add up to more than 324.
- Labels: **[E]** evidence, **[I]** inference, **[U]** unknown.

## Activity per capability

[E] Sorted by changes. "w/o" rows leave out the one shared file named in the contract.

| Capability             | Changes | Share | Commits |
| ---------------------- | ------- | ----- | ------- |
| editor-ui              | 598     | 20.8% | 120     |
| **interaction**        | 431     | 15.0% | **165** |
| - w/o `App.tsx`        | 307     | 10.7% | 108     |
| text                   | 171     | 6.0%  | 53      |
| rendering              | 167     | 5.8%  | 60      |
| **arrows**             | 165     | 5.7%  | 71      |
| embedding-api          | 146     | 5.1%  | 101     |
| - w/o `types.ts`       | 74      | 2.6%  | 52      |
| ai-diagrams            | 141     | 4.9%  | 30      |
| insert                 | 121     | 4.2%  | 43      |
| shapes                 | 115     | 4.0%  | 48      |
| image-export           | 102     | 3.6%  | 35      |
| collaboration          | 93      | 3.2%  | 22      |
| viewport               | 86      | 3.0%  | 38      |
| persistence            | 65      | 2.3%  | 38      |
| history (undo/redo)    | 33      | 1.1%  | 21      |
| frames                 | 25      | 0.9%  | 17      |
| app-shell              | 19      | 0.7%  | 17      |
| _foundations (bucket)_ | 250     | 8.7%  | 114     |
| _platform (bucket)_    | 84      | 2.9%  | 33      |
| _docs (bucket)_        | 59      | 2.1%  | 49      |

- [E] Unmapped: 0%. Catch-all buckets: 13.7% of changes.
- [E] Agent-authored: 0 commits by author. 16 of 324 (5%) carry an AI co-author trailer (Q2 3, Q3 10, Q4 3). Undeclared AI use is [U].
- [E] Change counts are lumpy. One commit supplies 38 of 171 text changes (`ea74995af`, extended fonts) and 32 of 167 rendering changes (`b03c3bb2c`, vendored roughjs). Commit counts are the safer ranking.

## Top files in top capabilities

[E] Number = counted commits touching the file. All files here exist at HEAD.

| Capability | Files |
| --- | --- |
| interaction | `components/App.tsx` 124, `appState.ts` 19, `element/src/collision.ts` 17, `tests/selection.test.tsx` 17, `element/src/bounds.ts` 12, `element/src/selection.ts` 12 |
| editor-ui | `css/styles.scss` 25, `actions/actionProperties.tsx` 22, `components/LayerUI.tsx` 21, `components/Actions.tsx` 18, `components/icons.tsx` 17 |
| embedding-api | `types.ts` 72, `index.tsx` 35, `package.json` 17 |
| arrows | `element/src/binding.ts` 28, `element/src/linearElementEditor.ts` 22, `linearElementEditor.test.tsx` 19, `actions/actionFinalize.tsx` 17 |
| rendering | `renderer/interactiveScene.ts` 23, `element/src/renderElement.ts` 20, `canvases/InteractiveCanvas.tsx` 18, `renderer/staticScene.ts` 12 |
| text | `wysiwyg/textWysiwyg.tsx` 27, its test 24, `components/App.text.ts` 13, `element/src/textElement.ts` 12 |
| shapes | `element/src/shape.ts` 17, `element/src/newElement.ts` 10, `ConvertElementTypePopup.tsx` 9 |
| viewport | `actions/actionCanvas.tsx` 20, `components/App.viewport.ts` 8 |
| persistence | `data/restore.ts` **25 of 38 commits**, `restore.test.ts` 14, `data/blob.ts` 7 |
| image-export | `scene/export.ts` 11, `export.test.ts` 11, `renderer/staticSvgScene.ts` 10 |
| collaboration | `collab/Collab.tsx` 9, `excalidraw-app/data/index.ts` 6, `UserList.tsx` 6 |
| foundations | `locales/en.json` 47, `common/src/constants.ts` 20 |

[E] `App.tsx` is in 124 of 324 commits (38%). Q1 24, Q2 12, Q3 50, Q4 38.

## Trend

[E] Share of each quarter's commits that touch the capability, then changes per quarter. Labels and campaign names are [I], read from commit subjects.

| Capability | % of commits Q1/Q2/Q3/Q4 | Changes Q1/Q2/Q3/Q4 | Label | Campaign behind it |
| --- | --- | --- | --- | --- |
| interaction | 34/46/67/51 | 54/41/170/166 | rising | toolbar and active-tool rewrite (Jul); logic moved out of `App.tsx` (Sep-Oct) |
| - w/o `App.tsx` | 22/29/42/37 | 30/29/120/128 | rising | same; new `App.*.ts` files are part of the rise |
| arrows | 24/15/26/19 | 37/10/65/53 | constant | binding rework runs all year |
| editor-ui | 34/20/47/37 | 144/31/256/167 | constant, Q3 peak | SCSS (Jan), toolbar rewrite (Jul), zen mode and compact panel (Sep) |
| text | 14/7/17/22 | 24/3/43/101 | rising | sticky notes (Sep), wrap and auto-resize (Oct-Nov), extended fonts (Dec) |
| rendering | 18/15/18/21 | 22/13/45/87 | constant | Q4 changes inflated by vendored roughjs |
| embedding-api | 30/20/37/32 | 38/11/48/49 | constant | state/lifecycle API (Mar), UI control and viewport props (Jul-Aug), `exportScene` and cross-document (Oct) |
| shapes | 8/15/18/18 | 8/21/41/45 | rising | freedraw (Jun), draw-to-shape (Jul), bucket fill (Aug), arcs (Dec) |
| viewport | 1/15/22/10 | 1/7/47/31 | spike in Q3 | viewport locking and status frame (Jul-Aug), minimap (Nov) |
| insert | 11/5/12/20 | 32/3/30/56 | rising in Q4 | crop modifiers, embeds, split paste |
| image-export | 9/15/6/15 | 16/12/14/60 | rising in Q4 | `exportScene` (Oct), tiled PNG and new dialog (Dec) |
| collaboration | 6/0/5/12 | 14/0/10/69 | **spike in Dec** | 5 December commits hold 55 of the 93 changes: cursors, smaller messages, remote animation and selection |
| ai-diagrams | 17/2/4/10 | 85/1/5/50 | two bursts | Text-to-Diagram v2 (Jan), Mermaid v3 layout and lazy loading (Oct-Dec) |
| persistence | 9/17/14/10 | 17/10/21/17 | constant | repairs in `restore.ts` |
| history | 7/10/7/4 | 6/9/10/8 | constant, low | - |
| frames | 0/12/3/9 | 0/9/4/12 | small bursts | membership fixes (Apr-Jun, Oct-Nov) |
| app-shell | 3/2/4/9 | 3/1/4/11 | low; Q4 rise follows collaboration | - |
| platform | 9/20/1/16 | 15/32/1/36 | bursts | Docker and action pinning (May), bundle stats (Oct) |
| docs | 5/10/18/24 | 4/4/20/31 | rising | `CHANGELOG.md` is 36 of 59 changes (prose, not ranked) |

"Seasonal" cannot be shown from one year [U].

## Fix pressure

Heuristic [E]: subject contains a word starting `fix`, `hotfix`, `revert`, `regress` or `incident`, or the word `bug(s)` or `broken`. Whole words, so "debug" does not match. Bug-labelled issues were not used.

**Baselines.** 168 of 324 commits (52%) are fixes, because `fix(editor):` is a routine prefix. Fixes tend to be narrow and features wide, so per-capability shares sit lower: **36%** over all capability touches, **64%** (141 of 220) among commits touching 3 capabilities or fewer. Compare the columns with those two numbers.

| Capability | Fix share (base 36%) | Fix share, narrow commits (base 64%) | Cross-cutting fixes (> 3) | Reading of the subjects |
| --- | --- | --- | --- | --- |
| frames | 65% (11/17) | 5/6 | 6 | real: wrong membership, clipping, order. Small sample |
| **arrows** | **54% (38/71)** | **77% (27/35)** | 11 | real: endpoints jump, bindings lost, crashes |
| image-export | 46% (16/35) | 8/10 | 8 | mixed; half is spillover |
| rendering | 43% (26/60) | 76% (13/17) | 13 | half spillover; own fixes are mostly dark mode and blurry or invisible output |
| **interaction** | 43% (71/165) | 64% (47/73) | 24 | real, at baseline: hit tests, groups, selection |
| - w/o `App.tsx` | 42% (45/108) | 69% (29/42) | 16 | same |
| persistence | 42% (16/38) | 10/11 | 6 | real: `restore` repairing bad saved data |
| shapes | 42% (20/48) | 7/12 | 13 | mostly spillover |
| ai-diagrams | 40% (12/30) | 6/8 | 6 | clean-up in the weeks after v2 (6 of 12 in January) |
| text | 38% (20/53) | 70% (14/20) | 6 | real but ordinary: follow-ups to new features |
| history | 38% (8/21) | 3/5 | 5 | mostly spillover |
| editor-ui | 37% (44/120) | 58% (29/50) | 15 | UI polish (rule 5) |
| viewport | 34% (13/38) | 6/9 | 7 | animation tuning (rule 5) |
| insert | 33% (14/43) | 4/12 | 10 | mostly spillover |
| platform | 24% (8/33) | 6/19 | 2 | CI and build iteration (rule 5) |
| app-shell | 24% (4/17) | 1/5 | 3 | spillover |
| collaboration | 23% (5/22) | 3/6 | 2 | low; largest work is only weeks old, see Unknowns |
| embedding-api | 17% (17/101) | 3/19 | 14 | low; changes here are features |
| - w/o `types.ts` | 15% (8/52) | 1/12 | 7 | same |

Counts are shown instead of percentages where there are fewer than 15 narrow commits. _foundations_ 34%, _docs_ 18%: buckets, not ranked.

**What the fixes are about** (subjects matched by keyword, obvious mismatches removed) [E]:

- **Arrows and binding: about 45 of 168 fixes (27%)**, spread over every quarter. This is the largest single theme.
- Frames: 11 of the 12 subjects that mention frames are fixes.
- Restore: 7 fixes say so in the subject (`#10597`, `#10673`, `#10816`, `#11235`, `#11321`, `#11827`, `#12033`). At least 2 repair arrow data (`#10816`, `#11235`), so arrow defects also reach saved files [I].

**Files with the highest fix share** (8 or more commits, tests left out) [E]:

| File | Fixes / commits |
| --- | --- |
| `element/src/frame.ts` | 8/9 |
| `element/src/arrows/focus.ts` | 7/8 |
| `components/ConvertElementTypePopup.tsx` | 7/9 |
| `element/src/resizeElements.ts` | 6/9 |
| `element/src/binding.ts` | 18/28 |
| `components/App.selectionTool.ts` | 6/10 |
| `element/src/linearElementEditor.ts` | 13/22 |
| `element/src/collision.ts` | 10/17 |
| `data/restore.ts` | 12/25 |
| `components/App.tsx` | 43/124 (35%, below the repo's 52%) |

**Reverts** [E]: 2 by subject, neither cross-cutting nor a failed feature: `5681e7d8b` (promo banner, editor-ui) and `5b0f5a4c2` (animation duration, viewport). Other squash bodies mention reverts made inside the pull request; those never reached master and are not counted.

## Co-change between capabilities

[E] 14 of 324 commits dropped (more than 9 capabilities). Support = shared commits; confidence = support ÷ commits of the less active side. The first columns use the contract rule. The last column leaves out `App.tsx`, `types.ts` and test files.

| Pair | Support | Confidence | Stricter count | Reading |
| --- | --- | --- | --- | --- |
| embedding-api + interaction | 68 | 76% | 5 (13%) | mostly an **artefact** of `App.tsx` and `types.ts` |
| editor-ui + interaction | 62 | 58% | 29 (37%) | real but near chance (lift 1.1) |
| arrows + interaction | 46 | 72% | 22 (41%) | real |
| interaction + rendering | 35 | 70% | 18 (38%) | moderate |
| interaction + shapes | 31 | 89% | 17 (59%) | real |
| interaction + text | 30 | 70% | 17 (44%) | real |
| interaction + viewport | 27 | 84% | 10 (33%) | mostly `App.tsx` |
| editor-ui + viewport | 23 | 72% | 22 (73%) | real: zoom controls and status frame |
| arrows + rendering | 19 | 38% | 18 (38%) | real |
| frames + interaction | 11 | 79% | 9 (69%) | real, small |
| ai-diagrams + embedding-api | 11 | 52% | 11 (55%) | [I] dependency bumps and exports in the package |
| arrows + persistence | 8 | 32% | 8 (32%) | real: arrow data repaired on load |
| app-shell + collaboration | 8 | 57% | 8 (57%) | strongest link relative to size (lift 10) |

Pairs with `foundations` (54-60 shared commits with interaction, embedding-api, editor-ui) come largely from `en.json` and shared constants; see hub files.

## Hub files and freshness

[E] Partners = other capabilities seen together with the file in at least 2 commits (18 possible). Commits are after the 14 dropped ones.

| File | Partners | Commits | What it is | Verdict |
| --- | --- | --- | --- | --- |
| `components/App.tsx` | 18 | 112 | the editor's central component | **real hub**: most capabilities pass through it |
| `locales/en.json` | 18 | 40 | English texts | mechanical: keys are typed from this file and CI runs the type check |
| `excalidraw/types.ts` | 17 | 63 | public types and the editor's own shared types | real hub with two roles; the type check catches shape changes in the repo, not in host apps |
| `CHANGELOG.md` | 16 | 28 | prose | mechanical |
| `excalidraw/index.tsx` | 15 | 28 | list of public exports | by design; host apps are external |
| `components/Actions.tsx` | 13 | 16 | styles panel and toolbar parts | UI hub |
| `actions/actionFinalize.tsx` | 13 | 16 | ends drawing or editing an element | **real hub**, small file name, wide reach |
| `renderer/interactiveScene.ts` | 12 | 20 | draws selection and handles | real |
| `css/styles.scss` | 12 | 21 | global styles | UI polish |
| `tests/selection.test.tsx` | 12 | 14 | test | follows the code |
| `actions/types.ts` | 12 | 10 | list of action names | mechanical: registry |
| `data/restore.ts` | 11 | 19 | repairs loaded drawings | **real**: must learn about each new element property |
| `wysiwyg/textWysiwyg.tsx` | 11 | 21 | on-canvas text editor | real |
| `components/canvases/InteractiveCanvas.tsx` | 11 | 16 | passes state to the renderer | wiring |
| `appState.ts` | 11 | 15 | default editor state | registry-like |

Roles are [I] from file names and commit subjects, except `en.json`, confirmed in `i18n.ts`, `package.json` and `lint.yml`.

Freshness [E]: every file named here exists at HEAD. 20 of the 814 files touched in the window no longer exist; the busiest are `components/footer/Footer.tsx` (6 commits), `packages/utils/src/export.ts` (4) and `tests/colorInput.test.ts` (4). None is in a top list.

## Mechanical signals

| Signal | Why it is not a risk |
| --- | --- |
| Overall 52% fix share | commit-prefix habit; only the distance from the baseline means something |
| `en.json` and `CHANGELOG.md` as hubs | every visible change adds a text or a note (rules 3, 8) |
| embedding-api + interaction, 68 shared commits | shared file `types.ts` plus `App.tsx`; 5 remain without them (rule 4) |
| `dd8296af1` (type narrowing, 15 capabilities), `d3a9c2a19` (cross-document, 14), `808d068e1` (skeleton binding, 9) | three wide fixes that raise the fix share of nearly every small capability (rule 12) |
| `d9c9e1ced`, `cf212b2f3` | features with "fixes" in the subject, counted as fixes |
| Text and rendering volume in Q4 | extended fonts and vendored roughjs, one commit each |
| editor-ui, viewport, platform fixes | polish, animation and CI iteration (rule 5) |

## Unknowns

- **Capabilities that should change together but do not.** History shows few or no shared commits, which is not proof that they are independent:
  - history (undo) + collaboration: 0 shared commits (rule-counted).
  - persistence + collaboration: 1 (`6c908553a`). Both decide how foreign or old data is accepted.
  - image-export + rendering: 7. Canvas and SVG output may be kept in step by hand.
- **Host apps.** Breakage from changes in `types.ts` and `index.tsx` shows up in other repositories.
- **Collaboration's low fix share.** Most of its changes landed in December, so follow-up fixes may not exist yet. The message relay is a server outside this repo.
- **Severity.** Subjects do not say how many users a defect hit or whether data was lost.
- **Squash merges** hide fixes and reverts made inside a pull request.
- `App.tsx` is counted in interaction, whatever the change was about. Logic moved out into `App.*.ts` files during the year, so comparing quarters per file is unsafe.
- No tool was missing.

## Commands run

- `python3 context/map/.work/history-analyze.py`, `history-deep.py`, `history-topic.py` (all import `count.py`; output in `history-out.txt`, `history-deep.txt`)
- `git cat-file -e HEAD:<path>`, `git ls-tree -r --name-only HEAD`
- `git log --grep` for revert wording in bodies; `git log -1 --format=%b <sha>`
- `git show HEAD:packages/excalidraw/i18n.ts`, `git grep` on `package.json` and `.github/workflows`
