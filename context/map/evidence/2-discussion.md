# Evidence: discussion

**Sources.** `gh`, read-only, upstream `excalidraw/excalidraw`, items created 2026-01-01..2026-12-29; `git-log.txt` through `count.py`; tracked files at `HEAD`. Fetched in 10-day slices: 72 of 72 files non-empty, largest 163 items (limit 400), none missing. **Volume.** 1842 PRs (328 merged to master, 1 merged to another branch, 1127 open, 386 closed unmerged) and 640 issues (489 open).

**Attribution**

- PRs with a commit (324 counted): by files, once per capability touched. 104 of them touch more than 3 capabilities, so the columns do not add up.
- Unmerged PRs (1514) and issues (640): one capability each, from the issue label if there is one, else the first match in an ordered title word list (`V` and `LAB` in `.work/discussion-analyze.py`).
- Unattributed: 138 PRs (9%) and 88 issues (14%), mostly spam, bare titles ("Dev", "Bug") and non-English titles.
- Checks: for merged PRs the title guess was among the capabilities the files touched in 223 of 308 cases (72%). In a hand-read random sample of 60 titles about 4 were clearly wrong and 5 debatable. One rule ("arrow keys" is not `arrows`) was corrected afterwards. Treat title-based figures as approximate.

## Buzz per capability

"Bug-like" is a title-word test, because the `bug` label is hardly used any more (4 of 640 issues). "Old bugs" are open issues with the `bug` label; all 183 date from 2020-2025.

| Capability | Merged PRs | ...with human review | Open PRs | Closed unmerged | Issues (open) | Bug-like (open) | Old bugs |
| --- | --- | --- | --- | --- | --- | --- | --- |
| interaction | 165 (108 without App.tsx) | 39% | 83 | 26 | 41 (32) | 18 (12) | 14 |
| editor-ui | 120 | 31% | 146 | 72 | 66 (58) | 23 (20) | 14 |
| embedding-api | 101 (52 without types.ts) | 33% | 19 | 8 | 6 (6) | 2 (2) | 5 |
| arrows | 71 | 72% | 88 | 22 | 38 (28) | 12 (6) | 20 |
| rendering | 60 | 62% | 19 | 10 | 11 (11) | 5 (5) | 11 |
| text | 53 | 30% | 115 | 23 | 61 (50) | 20 (13) | 25 |
| shapes | 48 | 47% | 81 | 28 | 37 (32) | 9 (6) | 11 |
| insert | 43 | 26% | 134 | 15 | 98 (83) | 30 (24) | 17 |
| persistence | 38 | 48% | 49 | 11 | 32 (23) | 17 (11) | 8 |
| viewport | 38 | 28% | 46 | 5 | 22 (18) | 11 (9) | 7 |
| image-export | 35 | 41% | 48 | 14 | 22 (17) | 11 (9) | 7 |
| ai-diagrams | 30 | 32% | 28 | 9 | 27 (20) | 9 (7) | 2 |
| collaboration | 22 | 50% | 30 | 15 | 18 (15) | 9 (7) | 10 |
| history | 21 | 55% | 14 | 4 | 6 (5) | 3 (3) | 7 |
| frames | 17 | 29% | 37 | 5 | 13 (11) | 6 (5) | 3 |
| app-shell | 17 | 47% | 7 | 7 | 12 (9) | 4 (2) | 0 |
| foundations | 114 | 45% | 30 | 8 | 6 (4) | 4 (2) | 1 |
| platform | 33 | 28% | 30 | 20 | 23 (19) | 9 (8) | 5 |
| docs | 49 | 36% | 57 | 13 | 13 (8) | 2 (2) | 0 |
| unattributed | 0 | - | 66 | 72 | 88 (40) | 26 (16) | 16 |

Reverts are listed under Friction: only two commits say "revert", too few for a column.

### How review works (evidence)

Human review = a GitHub review by someone other than the author, bots removed.

|                 | PRs  | Human review | Any reply from a team member |
| --------------- | ---- | ------------ | ---------------------------- |
| Merged          | 328  | 144 (44%)    | 144                          |
| Open            | 1127 | 71 (6%)      | 17 (1.5%)                    |
| Closed unmerged | 386  | 20 (5%)      | 87 (23%)                     |

- One maintainer, `dwelle`, authored 209 of the 328 merged PRs; 28 of those (13%) have a human review. Of the 113 other human-authored merged PRs, 110 have one. The missing review sits with the main author, not with contributors.
- Large merged PRs with no reply from another person: sticky notes #12064 (8285 lines), context menu #12914 (6320), bucket fill #11799 (5529), ellipse arcs #12849 (5085). Review outside GitHub is not visible.
- Median time to merge is 0.14 days (about 3.5 hours).
- PRs created per quarter: 309, 334, 439, 760. Merged per quarter: 86, 41, 98, 103. Intake grew, merging did not follow.
- The open queue comes from 746 authors, 580 with one PR each. 711 of the 1127 have a fix-like title.
- Issues: 58 of 640 (9%) have a reply from a team member; 243 (38%) have no human reply.

## Friction

### Second attempts

Files (tests, `App.tsx`, `types.ts` left out) fixed again within 7 days of the previous fix. This is a proxy: it also catches unrelated fixes in a busy file.

| Capability | Fix pairs | Most repeated file |
| --- | --- | --- |
| arrows | 15 | `element/src/binding.ts` (18 fixes, 8 within 7 days of the last), `linearElementEditor.ts` (13, 4) |
| interaction | 12 | `element/src/collision.ts` (10, 4) |
| editor-ui | 8 | `actions/actionProperties.tsx` (8, 3) |
| text | 6 | `wysiwyg/textWysiwyg.tsx` (11, 4) |
| rendering | 6 | `renderer/interactiveScene.ts` (9, 3) |
| viewport | 5 | `actions/actionCanvas.tsx` (6, 3) |

### Chains

The commits are evidence. That they form one story is inference, unless marked "stated".

| Capability | Chain |
| --- | --- |
| arrows | Invalid arrow data, fixed repeatedly: #10816, #11235, #11241 ("speculative fixes"), #11321, #11607. #11701 (stale bindings crash) is still open |
| arrows | Hit test #10753 open 229 days, merged 09-23; follow-up #12156 next day (stated) |
| rendering, editor-ui | Dark mode without CSS filters #10578 (01-04), then #10600 grid colour, #10695 "regression" on SVGs, #10712 Safari, #10773 "hex8 regression #10578" (stated) |
| frames | Membership and clipping: #11250, #11257, #11485, #11490, #12270, #12510, #12516, #12718, #13059, from April to December |
| viewport | Animation: #11553, #11562, #11600 (revert to 500 ms), #11604, #11678 in three weeks. Status frame #11819, then three fixes in two days (#11840, #11841, #11848) |
| ai-diagrams | Text-to-diagram v2 #10530 (01-15), then #10657, #10662, #10668, #10679, #10680, #10681 within a week. Quiet later |
| image-export | Fonts and canvas in export: #12374, #12471, #12755, from October to November |
| text | Auto-resize #12634 (11-15), follow-ups #12672 (11-18) |

Explicit reverts: #12735 (promo banner) and #11600 (animation time). Both small.

### Slow or contested PRs

- Longest open before merge: #10753 (229 days, arrows), #10947 (174, text on arrows), #11601 (149, fonts), #10964 (127, arrows), #11787 (125, UI regions), #10972 (114, arrows). Four of the six concern arrows.
- Most human messages: #11997 cross-document support (16), #12426 text editing on focus loss (10, closed unmerged), #10816 arrow restore (9).
- Repeat contributions: 8 PRs name issue #9527 (invalid hex colour), all closed unmerged; a fix landed as #11782. 7 each name #9276 (Ctrl+F in dialogs) and #9281, with 3 of each still open.

### User-reported harm

Picked by hand from title searches; reports are not reproduced.

| Theme | Issues |
| --- | --- |
| Lost drawings or images (persistence, insert) | #10754, #10765, #10907, #10915, #10927, #10935, #11232, #11249, #11348, #11738, #11868. Mostly short, with no cause given; some may be browser cleanup or another product |
| Share link that fails to load replaces the drawing with an empty one (collaboration) | #12567, open, with steps; no team reply |
| Deleted text comes back in shared sessions (collaboration) | #12738 and #12739 (same title), open |
| Crash or blank canvas (arrows) | #11701 and #12650 open; #10812, #11800, #11817 closed |
| Blank canvas from bad numbers (viewport, insert) | #12937, #13069, open |

### Security reports

- #11930: iframe content from collaborators rendered without validation. PR #12191 names it, was open 89 days and merged 2026-12-27; the issue is still open.
- #11385-#11389 (five reports, 05-24) and #12293 (link origin check): open, no replies. Validity unknown.
- #13122: a fork PR ran a script in the Vercel preview build. Closed 12-21; a maintainer replied that the project holds no env secrets, only short-lived Vercel credentials were exposed, no successful access was found, and fork protection is now on.

## Planning attention

None in the repo: no ADRs, RFCs, decision records or `context/changes`. `context/` holds only the handoff note, which was not read. Planning elsewhere is unknown.

## Debt markers

`TODO|FIXME|HACK|XXX` as whole words, in tracked code and config files after the noise filter, without locales: 110 in 290,714 lines.

| Capability    | Markers | Per 1000 lines |
| ------------- | ------- | -------------- |
| history       | 16      | 1.35           |
| embedding-api | 6       | 0.90           |
| frames        | 3       | 0.89           |
| foundations   | 11      | 0.72           |
| interaction   | 34      | 0.66           |
| app-shell     | 1       | 0.60           |
| persistence   | 3       | 0.44           |
| insert        | 7       | 0.44           |
| arrows        | 7       | 0.34           |

All others are at 0.24 or below. Top files: `flip.test.tsx` 9, `delta.ts` 7, `history.test.tsx` 5. Too few to rank anything on their own.

## Mechanical signals

- **insert, issue count:** 20 open issues and 6 open PRs ask to add a site to the embed allowlist. Routine requests, not defects.
- **editor-ui, 72 closed PRs:** partly many people sending the same small fix (hex colour, Ctrl+F). UI polish is trial and error (rule 5).
- **docs and platform PRs:** small typo, translation and Docker edits; several closed ones are accidental or spam.
- **interaction and embedding-api merged counts:** inflated by `App.tsx` and `types.ts`; use the figures in brackets.
- **Large cross-cutting PRs** (#12924 test removal, #11601 fonts, #12064, #11997) add one PR to 13 or more capabilities each (rule 12).
- **Bot comments:** every merged PR has bot messages; none counted as review.

## Unknowns

- Severity: with labels unused in 2026, real bugs cannot be separated from questions except by title.
- Whether the "lost drawing" reports share a cause, or belong to this repo at all.
- Whether open fix PRs are correct, or already solved on master.
- Discussion outside GitHub, and inside Excalidraw+ (not public).
- Inline review comments were not fetched one by one; a review counts once, so long threads are understated.
- Issues opened before 2026 were fetched only if open and labelled `bug`. The repo has 2268 open issues in all.
- Production errors: the app uses Sentry; its data is not visible here.

## Commands

`gh pr list` and `gh issue list` by date slice (`.work/discussion-fetch.sh`); `gh issue view` and `gh pr view` for the items checked (`discussion-verify.sh`); `gh label list`; `gh api` search count; `python3 discussion-tables.py`; `python3 discussion-friction.py`. All in `context/map/.work/`.
