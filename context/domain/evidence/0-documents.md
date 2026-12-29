# Sources: documents

- documents: 0 requirements, 6 narrative, about 30 reference, about 8 engineering
- **No product requirements, PRD, vision, ADR or RFC exists.** `context/foundation/` holds only a README about its conventions. The README, the npm developer docs and the changelogs carry the documented language.

## Domain documents

| path | kind | what it is about |
| --- | --- | --- |
| `README.md` | reference | product description: editor features, hosted app features, commercial product, CLI |
| `packages/excalidraw/README.md`, `packages/utils/README.md` | reference | embedding the editor, utilities |
| `packages/excalidraw/CHANGELOG.md` (2,795 lines), `packages/utils/CHANGELOG.md` | narrative (history) | dated releases; "Unreleased" at line 14 is the newest statement |
| `dev-docs/docs/codebase/frames.mdx`, `dev-docs/docs/codebase/json-schema.mdx` | reference | ordering and clipping rules; file and clipboard format |
| `dev-docs/docs/@excalidraw/excalidraw/api/**/*.mdx` (16 files, 2,403 lines) and `api/utils/utils-intro.md` (added after the docs agent found it missing) | reference | props, imperative API, initial data, export, restore, element skeleton, UI slots |
| `dev-docs/docs/@excalidraw/excalidraw/{faq,integration,installation,customizing-styles,development}.mdx` | reference | embedding guidance |
| `dev-docs/docs/@excalidraw/mermaid-to-excalidraw/**` | reference | a sister package's parser; only the terms shared with the editor matter |
| `dev-docs/docs/introduction/*.mdx`, `CONTRIBUTING.md` | engineering | setup, contributing |
| `AGENTS.md`, `CLAUDE.md`, `.github/copilot-instructions.md` | engineering | coding guidelines, translation workflow, package layout |
| `context/changes/open-drawing-analysis/{change,research}.md` | narrative | analysis of opening a saved drawing; owner priorities in `change.md` |
| `context/changes/refactor-opportunities/{change,plan-brief,plan,research}.md` and `reviews/` | narrative | splitting load-time repair into files |
| `context/HANDOFF.md` | narrative | working notes for this fork; not about the product |
| `context/map/repo-map.md` and `context/map/evidence/` | engineering | code and history analysis derived from the repository; not a statement of business intent |

The two change folders and the map describe the code as found. Their rules are observations unless the owner is quoted.

## Product goals

- "An open source virtual whiteboard with a hand-drawn style, collaborative and end-to-end encrypted. Sketch diagrams, wireframes or whatever you like at excalidraw.com, or embed the editor in your own app" — `README.md:33` (links removed)
- "**Infinite canvas**: zoom and pan without running out of room" — `README.md:40`
- "**Hand-drawn style**: shapes, arrows and text that look sketched" — `README.md:41`
- "or save the drawing as an `.excalidraw` JSON file, an open format." — `README.md:49`
- "**Customizable**: props, an imperative API and UI you can extend when you embed it." — `README.md:51`
- "is a minimal showcase of what you can build with Excalidraw" (about the hosted app) — `README.md:55`
- "**Real-time collaboration**: draw together in the same scene." — `README.md:58`
- "**End-to-end encryption**: the server can't read what you draw." — `README.md:59`
- "**Local-first**: autosaves to the browser." — `README.md:60`
- "**Shareable links**: export to a read-only link you can share with others." — `README.md:61`

These are a value proposition, not measurable goals. There are no success criteria and no stated non-goals, apart from "Excalidraw package doesn't come with collaboration built in" (`dev-docs/docs/@excalidraw/excalidraw/faq.mdx:5`).

## Change goals

- "The owner chose this for clean code with separated concerns." — `context/changes/refactor-opportunities/plan-brief.md:7`
- "A drawing looks the same after a reload, and after saving and opening a file." — `context/changes/refactor-opportunities/plan-brief.md:78`
- "a user who worked on something can no longer open or edit it, and it appears empty without any explanation. The owner would be very annoyed by that." — `context/changes/open-drawing-analysis/change.md:17`

## Limitations

- Developer documentation dominates; it describes the integration surface more than the business.
- The external documentation at plus.excalidraw.com and the commercial product are outside the repository.
- `dev-docs/` can lag behind the changelog; where they conflict, the newer dated statement wins.
