# Handoff: module 4 (10xArchitect) on Excalidraw, fresh start

Written 2026-12-29. Read this first in a new session, then start at "Next step".

## Goal

Build the four Architect artifacts and a two-page report **about one project only: this Excalidraw fork**. Follow the module 4 lessons and run the real 10x skills. The point of the skills is to record which decisions were made and why.

Battle Map Generator belongs to the Builder and Champion badges. It does not appear in the Architect report.

Deadline: the badge form is sent once, before 10 January 2027. Champion has not been started, so Architect must leave time for it.

## Why start again

- The first map, research and plan were written without running the skills. Only the final reviews used them.
- The first domain notes (L5) were about Battle Map Generator, so nothing described Excalidraw's domain.
- The lessons allow different projects, but say one repository from start to finish teaches the most.

## Branches

| Branch | Content |
| --- | --- |
| `architect/excalidraw-fresh` | **Work here.** Starts at `65d0ecd90`, the code before the refactor. Local only |
| `architect/repo-map` | First map, research and plan. Reference only |
| `architect/extract-export-layout` | First refactor, tests, two bug fixes and reviews. Reference only; pull request 1 inside the fork |

The old branches stay as they are. They are also the backup if time runs out.

## Decisions already made by the owner

- **Export, not arrows.** Arrow binding is the bigger risk. Export was chosen because time was short, it needed essential work that benefits the project, and the owner believes it is one of the most used features (a judgement, not a measurement).
- **Extract the size calculation.** The code was messy, with several responsibilities in one place. Separating them allows more unit tests, protects against regressions, and makes the code more readable and less of a black box.
- **Low cost and risk.** AI estimated both as low and the owner agreed. On Linux, manual testing in Chrome is limited, so a change that automated tests can mostly verify was preferred.
- **No upstream pull request, ever.** Pull requests only inside the fork, to show the changes.

These are the owner's reasons from the first round. Ask again at each decision; do not assume the same answer.

## Steps

Stop after each document so the owner can read it. Do not start the next step without a yes.

| Lesson | Run | Result |
| --- | --- | --- |
| L2 | `/10x-repo-map` | `context/map/repo-map.md` with evidence files |
| L3 | `/10x-new` with the goal taken from the map, then `/10x-research` with the prompt `m4l3-1` (trace, test gaps, blast radius) | `research.md` with "Feature overview" and "Technical debt" |
| L3 | Prompt `m4l3-2`: check every structural claim with ast-grep; confirm each zero with grep | Corrected `research.md` |
| L4 | `/10x-new refactor-opportunities` (prompt `m4l4-1`), `/10x-research` (prompt `m4l4-2`), then prompt `m4l4-3` | Ranked "Refactor opportunities" |
| L4 | `/10x-plan refactor-opportunities`; the owner chooses the option and questions at least one recommendation | `plan.md` |
| L4 | `/10x-plan-review`, in another new session | Reviewed plan |
| L5 | `/10x-domain-distillation`, then prompts `m4l5-2` and `m4l5-3` | Notes in `context/domain/` |
| Report | The lesson's structure, below | `context/architect-report.md` |

Prompts are in `.claude/prompts/`. The domain skill writes `domain-distillation.md`, while the lesson names it `01-domain-distillation.md`. Give the skill's file to prompts `m4l5-2` and `m4l5-3`.

**Choice to make at L4:** the lesson ends with a plan that is ready to implement. If the new plan matches the first refactor, the owner can reuse those commits, checked against the new plan with `/10x-impl-review`, or implement again with `/10x-implement`. If commits are reused, the documents must say that the code came first.

### Report: at most two pages

1. Projects described: name, stack, scale
2. Project map: 3–5 findings, risk zones, entry points, unknowns
3. Feature analysis: which flow and why; overview in 3–4 sentences; 2–3 debts, at least one confirmed with ast-grep
4. Refactoring plan: chosen option, what is not done, phases and checks
5. Domain: 3–5 terms, gaps between model and code, invariant 1 and its aggregate, which dependency leaks and through how many layers
6. Decisions that are mine: what AI suggested, what the owner decided and why

The lesson requires that the report stands without the source files and that the owner can defend it.

## Leads from the first round

Not facts for the new documents. The skills must find or reject them on their own.

- `configExportDimension` in `packages/excalidraw/scene/export.ts` did several jobs in 318 lines and overwrote its own config.
- Two size bugs: an empty scene with `widthOrHeight` gave 0×0; flat or empty content with only `width` or `height` gave a broken size.
- Invalid sizes (`NaN`, zero, negative) are not refused.

## Rules

- Ask before every push and every pull request.
- `.claude/` holds the course skills. It is ignored by git and must stay out of this public repository.
- Skills may use their helper agents; the owner approved that for this work.
- Say plainly when a step was done without its skill or was not checked.
- Explain in plain words; the owner is new to this codebase.
- Checks: `npx vitest run`, `npx tsc --noEmit`, `npx eslint --max-warnings=0 --ext .ts,.tsx <folders>`, `npx prettier --check <files>`.

## Next step

Run `/10x-repo-map` on this branch.
