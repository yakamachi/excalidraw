# Extract the export size calculation: Plan Brief

> Full plan: `context/changes/refactor-opportunities/plan.md` Research: `context/changes/refactor-opportunities/research.md`

## What & Why

The rules that decide an exported image's size sit inside a 318-line async function that also loads fonts and cleans up the scene. Moving them into one pure function makes public sizing options testable on their own and removes a repeated formula.

## Starting Point

All image exports go through `configExportDimension`. Four sizing behaviours have no tests.

## Desired End State

One small file owns the size rules, with direct tests. Exports look exactly as before.

## Key Decisions Made

| Decision | Choice | Why | Source |
| --- | --- | --- | --- |
| Which refactor | Size calculation | Best gain for the risk | Owner, from research |
| Order | Tests, move, cleanup | A failure points to one step | Plan |
| Location | New file `scene/exportLayout.ts` | Keeps `export.ts` from growing | Plan |
| SVG rounding | Leave as is | Would change output for library users | Research |
| Upstream | Fork only | The export API may still change | Research |

## Scope

**In scope:** the size calculation, its types, its tests, the repeated formula.

**Out of scope:** the dialog, preview measuring, public API, SVG rounding.

## Phases at a Glance

| Phase | What it delivers | Key risk |
| --- | --- | --- |
| 1. Record behaviour | Tests for untested options | Pinning a bug as correct; values were checked against the docs |
| 2. Move | New file, same logic | Changing the order of steps |
| 3. Clean up | Named steps, one formula | Slowing the dialog's size label |

## Success Criteria (Summary)

- All existing tests pass without edits.
- New tests fail when the calculation is broken on purpose.
- Exported files look the same in Chrome and Firefox.
