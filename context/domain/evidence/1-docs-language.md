# Evidence: language in the documents

Written 2026-12-29 at HEAD `e1c5e2191`. No source code was opened.

**Labels:** **[E]** evidence, quoted from a document read in this session. **[I]** inference. **[U]** unknown. Rows in Terms and Rules are [E] unless marked otherwise; the *kind* column is always this report's classification [I]. Quotes drop link targets, bold and code marks; "…" marks an omission.

**Weight of sources:** there are no requirements documents. "The business states" here means the README, the npm developer docs and the changelog. Many rules describe an API contract for host apps, not a promise to a person who draws.

## Coverage

| Documents | How read |
| --- | --- |
| `README.md`, `packages/excalidraw/README.md`, `packages/utils/README.md` | in full |
| `dev-docs/docs/codebase/frames.mdx`, `json-schema.mdx` | in full |
| `dev-docs/docs/@excalidraw/excalidraw/api/`: constants, props, initialdata, excalidraw-api, ui-options, render-props, restore, export, `utils/utils-intro.md` | in full |
| same folder: element skeleton | in full except style-only lines of the code samples |
| same folder: `children-components/*.mdx`, `api-intro.mdx` | prose and tables, not code samples |
| `faq.mdx`, `installation.mdx` | in full |
| `integration.mdx` | lines 1–150 in full, the rest skimmed (bundler and script setup) |
| `customizing-styles.mdx` | lines 1–30; `development.mdx` of the package: skimmed, setup only |
| `mermaid-to-excalidraw/**` | prose of `api.mdx`, `codebase/`; `installation.mdx` and `development.mdx` not read |
| `packages/excalidraw/CHANGELOG.md` | lines 1–1250 (Unreleased, 0.18.0, 0.17.3, start of 0.17.0) read, 0.18.0 fixes as titles; lines 1250–2795 searched by term, matching lines and lines 1376–1394, 2066–2083, 2335–2392 read |
| `packages/utils/CHANGELOG.md` | in full |
| `AGENTS.md`, `CLAUDE.md`, `CONTRIBUTING.md`, `.github/copilot-instructions.md`, `dev-docs/docs/introduction/{contributing,get-started}.mdx` | read for rules; `introduction/development.mdx`: lines 25–96 (two rules found, R66 and R67) |

**Narrative sample:** read `context/changes/open-drawing-analysis/{change,research}.md` and `context/changes/refactor-opportunities/{change,plan-brief}.md` in full, `research.md` and `plan.md` of the second folder almost in full (last lines cut), `reviews/impl-review.md` in full. Titles only: `reviews/plan-review.md`. First 60 lines: `context/HANDOFF.md` (about this fork's working process). `context/foundation/README.md` read: conventions only.

**Skipped:** `context/map/**`, because it is analysis derived from code.

**Inventory gap [E]:** `dev-docs/docs/@excalidraw/excalidraw/api/utils/utils-intro.md` is missing from `0-documents.md`, which lists only `.mdx` files. It holds rules about saving, loading and library items.

## Terms

### The drawing and where it lives

| Term | Variants | Kind | Definition in the source's words | Also at |
| --- | --- | --- | --- | --- |
| scene | drawing, diagram, document (see Multiple meanings) | entity | No definition found. Nearest: "When saving an Excalidraw scene locally to a file" `dev-docs/docs/codebase/json-schema.mdx:7` | `README.md:58`, `README.md:101`, `dev-docs/docs/@excalidraw/excalidraw/api/utils/utils-intro.md:251` |
| `.excalidraw` file | Excalidraw file, Excalidraw schema, "open format" | value | "save the drawing as an `.excalidraw` JSON file, an open format" `README.md:49` | `dev-docs/docs/codebase/json-schema.mdx:7`, `packages/excalidraw/CHANGELOG.md:100` |
| Excalidraw clipboard format | `excalidraw/clipboard` | value | "the JSON schema is similar to `.excalidraw` format, except it differs in attributes" `dev-docs/docs/codebase/json-schema.mdx:79` | `dev-docs/docs/codebase/json-schema.mdx:85` |
| canvas | infinite canvas | thesis, also a UI surface | "zoom and pan without running out of room, with a minimap to find your way around" `README.md:40` | `dev-docs/docs/codebase/json-schema.mdx:16` |
| appState | app state, editor state, scene settings | value | "Additional application state/configuration" `dev-docs/docs/codebase/json-schema.mdx:17`; "editor state (canvas config, preferences, ...)" `dev-docs/docs/codebase/json-schema.mdx:44` | `packages/excalidraw/CHANGELOG.md:100` |
| files | BinaryFiles, image data | value | "Data for excalidraw `image` elements" `dev-docs/docs/codebase/json-schema.mdx:18` | `dev-docs/docs/@excalidraw/excalidraw/api/props/excalidraw-api.mdx:378` |
| name (of the drawing) | scene name | value | "This prop sets the `name` of the drawing which will be used when exporting the drawing" `dev-docs/docs/@excalidraw/excalidraw/api/props/props.mdx:229` | `packages/excalidraw/CHANGELOG.md:213` |
| scene version | | measure | "This function returns the current `scene` version" `dev-docs/docs/@excalidraw/excalidraw/api/utils/utils-intro.md:251` | |
| initialData | | value | "The initial data with which app loads" `dev-docs/docs/@excalidraw/excalidraw/api/props/props.mdx:7` | `dev-docs/docs/@excalidraw/excalidraw/api/props/initialdata.mdx:7` |
| restore | repair, normalize | operation | "This function makes sure elements and state is set to appropriate values and set to default value if not present" `dev-docs/docs/@excalidraw/excalidraw/api/utils/restore.mdx:90` | `dev-docs/docs/@excalidraw/excalidraw/api/utils/utils-intro.md:7`, `packages/excalidraw/CHANGELOG.md:2322` |
| Local-first | autosave | policy | "autosaves to the browser" `README.md:60` | |

### Elements

| Term | Variants | Kind | Definition in the source's words | Also at |
| --- | --- | --- | --- | --- |
| element | Excalidraw element | entity | No definition found. Nearest: "An array of objects representing excalidraw elements on canvas" `dev-docs/docs/codebase/json-schema.mdx:16` | `README.md:42` (list of tools) |
| deleted element | non deleted, `isDeleted` | state | No definition found. "Returns all the elements including the deleted in the scene" `dev-docs/docs/@excalidraw/excalidraw/api/props/excalidraw-api.mdx:28` | `dev-docs/docs/@excalidraw/excalidraw/api/props/excalidraw-api.mdx:29`, `dev-docs/docs/@excalidraw/excalidraw/api/utils/utils-intro.md:11` |
| invisibly small element | | state | "Returns `true` if element is invisibly small (e.g. width & height are zero)" `dev-docs/docs/@excalidraw/excalidraw/api/utils/utils-intro.md:51` | `packages/excalidraw/CHANGELOG.md:2387` |
| `created` | creation time, creation date | value | "A number is the client's wall-clock time in epoch milliseconds when this element instance was created" `dev-docs/docs/codebase/json-schema.mdx:67` | `packages/excalidraw/CHANGELOG.md:142` |
| `version`, `versionNonce` (element) | | measure | No definition found. "if you're using element version to detect the update" `dev-docs/docs/@excalidraw/excalidraw/api/utils/restore.mdx:47` | `packages/excalidraw/CHANGELOG.md:2369` |
| fractional index | index, ordering index | value | No definition found. "This is to prevent possible issues caused by using stale (too old, too long) indices" `dev-docs/docs/@excalidraw/excalidraw/api/utils/restore.mdx:56` | `packages/excalidraw/CHANGELOG.md:760` |
| `customData` | custom data | value | "You can use this to add any extra information you need to keep track of" `dev-docs/docs/@excalidraw/excalidraw/api/props/props.mdx:40` | `packages/excalidraw/CHANGELOG.md:169`, `packages/excalidraw/CHANGELOG.md:1164` |
| linear element | line, arrow | value | "returns true if the element is `linear` type (`arrow` … `line`) else returns `false`" `dev-docs/docs/@excalidraw/excalidraw/api/utils/utils-intro.md:157` | |
| text container | container, bound text, label, labelled/labeled | entity | "[`label`] property is required for text containers" `dev-docs/docs/@excalidraw/excalidraw/api/excalidraw-element-skeleton.mdx:195` | `dev-docs/docs/@excalidraw/excalidraw/api/utils/restore.mdx:55`, `packages/excalidraw/CHANGELOG.md:1536` |
| arrow binding | bind, bound, arrow link (narrative documents) | operation, relation | "Arrows that follow your shapes: arrow binding, labeled arrows and elbow arrows" `README.md:43` | `dev-docs/docs/@excalidraw/excalidraw/api/excalidraw-element-skeleton.mdx:358`, `dev-docs/docs/codebase/frames.mdx:28` |
| binding area | | value | "one beyond its binding area is unbound" `packages/excalidraw/CHANGELOG.md:306` | `packages/excalidraw/CHANGELOG.md:834` |
| elbow arrow | plain (non-elbow) arrow | value | No definition found | `README.md:43`, `packages/excalidraw/CHANGELOG.md:93` |
| frame | frame element, frame children | entity | No definition found. "Frame children are clipped to their frame" `dev-docs/docs/codebase/frames.mdx:26` | `dev-docs/docs/@excalidraw/excalidraw/api/excalidraw-element-skeleton.mdx:466`, `packages/excalidraw/CHANGELOG.md:83`, `README.md:104` |
| belong to a frame | leave the frame, membership | state | "They still belong to the frame they're drawn from" `dev-docs/docs/codebase/frames.mdx:28` | `packages/excalidraw/CHANGELOG.md:85` |
| group | grouping, partial group, subgraph (Mermaid) | relation | No definition found. "an element is selected with its group" `packages/excalidraw/CHANGELOG.md:125` | `dev-docs/docs/@excalidraw/excalidraw/api/props/props.mdx:149` |
| locked element | unlock | state | "locked elements are skipped" `packages/excalidraw/CHANGELOG.md:125` | `packages/excalidraw/CHANGELOG.md:1458` |
| sticky note | `stickynote`, note | entity | "an always-filled note whose label auto-fits" `dev-docs/docs/@excalidraw/excalidraw/api/excalidraw-element-skeleton.mdx:279` | `packages/excalidraw/CHANGELOG.md:136` |
| `baseHeight` | base height | value | "the note carries `baseHeight` (the user's height; `height ≥ baseHeight`)" `packages/excalidraw/CHANGELOG.md:137` | `dev-docs/docs/@excalidraw/excalidraw/api/excalidraw-element-skeleton.mdx:304` |
| font ceiling | `baseFontSize`, user-facing size | value | "its label carries `baseFontSize` (the user's font ceiling" `packages/excalidraw/CHANGELOG.md:137` | `dev-docs/docs/@excalidraw/excalidraw/api/excalidraw-element-skeleton.mdx:279` |
| ink | text color of a note | value | "The note's `strokeColor` is its ink" `dev-docs/docs/@excalidraw/excalidraw/api/excalidraw-element-skeleton.mdx:279` | `packages/excalidraw/CHANGELOG.md:138` |
| wedge | pie slice, arc, partial ellipse | value | "With an arc, only the wedge between the ellipse's centre and that arc is drawn" `packages/excalidraw/CHANGELOG.md:34` | `packages/excalidraw/CHANGELOG.md:37` |
| flowchart node | node, next node, linked node | role of an element | "Nodes connected by plain (non-elbow) arrows now count as part of the flowchart too" `packages/excalidraw/CHANGELOG.md:93` | `README.md:44`, `packages/excalidraw/CHANGELOG.md:91` |
| embeddable | web embed, Web-Embeds, iframe element | entity | "Introducing Web-Embeds (alias iframe element)" `packages/excalidraw/CHANGELOG.md:1379` | `dev-docs/docs/@excalidraw/excalidraw/api/props/props.mdx:259` |
| element link | element linking, link for selection | value | "element links, which can be used to navigate to a particular element or a group" `dev-docs/docs/@excalidraw/excalidraw/api/props/props.mdx:149` | `packages/excalidraw/CHANGELOG.md:452` |
| element skeleton | `ExcalidrawElementSkeleton`, Skeleton API | value | "This is the simplified version of … type with the minimum possible attributes" `dev-docs/docs/@excalidraw/excalidraw/api/excalidraw-element-skeleton.mdx:5` | `dev-docs/docs/@excalidraw/mermaid-to-excalidraw/api.mdx:3` |
| image crop | cropping | operation | "drop in images and crop them" `README.md:47` | `packages/excalidraw/CHANGELOG.md:450` |
| font provider | custom font, built-in font | role | "fonts beyond the built-in ones, each supplied by a provider under its key" `packages/excalidraw/CHANGELOG.md:64` | `packages/excalidraw/CHANGELOG.md:66` |

### Library

| Term | Variants | Kind | Definition in the source's words | Also at |
| --- | --- | --- | --- | --- |
| library | shape library, `.excalidrawlib` data | entity | No definition found. "reuse shapes from public libraries or your own" `README.md:47` | `dev-docs/docs/@excalidraw/excalidraw/api/props/props.mdx:15`, `packages/excalidraw/CHANGELOG.md:2345` |
| library item | library items | entity | No definition found | `dev-docs/docs/@excalidraw/excalidraw/api/props/excalidraw-api.mdx:178`, `dev-docs/docs/@excalidraw/excalidraw/api/utils/utils-intro.md:189` |
| `published`, `unpublished` | library item status | state | "Default library item's `status` if not present" `dev-docs/docs/@excalidraw/excalidraw/api/props/excalidraw-api.mdx:182` | `dev-docs/docs/@excalidraw/excalidraw/api/utils/utils-intro.md:91`, `dev-docs/docs/@excalidraw/excalidraw/api/utils/restore.mdx:98` |
| install a library | import, `#addLibrary` | operation | "automatically imports library from url if `#addLibrary` hash key exists on initial load, or when it changes during the editing session" `dev-docs/docs/@excalidraw/excalidraw/api/utils/utils-intro.md:225` | `dev-docs/docs/@excalidraw/excalidraw/api/props/props.mdx:219` |
| merge (library) | replace | operation | "Whether to merge with existing library items" `dev-docs/docs/@excalidraw/excalidraw/api/props/excalidraw-api.mdx:179` | `dev-docs/docs/@excalidraw/excalidraw/api/utils/utils-intro.md:189` |

### Working together

| Term | Variants | Kind | Definition in the source's words | Also at |
| --- | --- | --- | --- | --- |
| real-time collaboration | live collaboration, collaboration mode, collab, multiplayer | policy, operation | "draw together in the same scene" `README.md:58` | `dev-docs/docs/@excalidraw/excalidraw/api/props/props.mdx:54`, `dev-docs/docs/@excalidraw/excalidraw/api/children-components/live-collaboration-trigger.mdx:10`, `packages/excalidraw/CHANGELOG.md:432` |
| live collaboration session | | entity | No definition found. "Whether live collaboration session is in effect" `dev-docs/docs/@excalidraw/excalidraw/api/children-components/live-collaboration-trigger.mdx:10` | |
| collaborator | user, remote user | role | "The list of collaborators to be updated in the scene" `dev-docs/docs/@excalidraw/excalidraw/api/props/excalidraw-api.mdx:67` | `packages/excalidraw/CHANGELOG.md:149` |
| room | | entity | No definition found. "`batcher.reset()` when leaving the room" `packages/excalidraw/CHANGELOG.md:150` | `packages/excalidraw/CHANGELOG.md:1936` |
| follow a collaborator | `userToFollow`, UNFOLLOW | operation | No definition found. "asks to stop following a collaborator whenever it navigates" `packages/excalidraw/CHANGELOG.md:161` | |
| remote update | versus local update | event | "updates which should never be recorded, such as remote updates or scene initialization" `dev-docs/docs/@excalidraw/excalidraw/api/props/excalidraw-api.mdx:156` | |
| reconciliation | | operation | No definition found. "Export reconciliation" `packages/excalidraw/CHANGELOG.md:756` | |
| end-to-end encryption | | policy | "the server can't read what you draw" `README.md:59` | `README.md:33` |
| shareable link | share link, read-only link | entity | "export to a read-only link you can share with others" `README.md:61` | `dev-docs/docs/@excalidraw/excalidraw/api/props/ui-options.mdx:53`, `packages/excalidraw/CHANGELOG.md:2715` |
| presenter, viewer | | role | "force `laser` for the presenter, `selection` + `interaction={false}` for viewers" `packages/excalidraw/CHANGELOG.md:223` | `packages/excalidraw/CHANGELOG.md:227` |

### Undo and modes

| Term | Variants | Kind | Definition in the source's words | Also at |
| --- | --- | --- | --- | --- |
| history | undo / redo stacks, multiplayer undo / redo | entity | "Captured updates are emmitted and listened to by other components, such as `History` for undo / redo purposes" `dev-docs/docs/@excalidraw/excalidraw/api/props/excalidraw-api.mdx:68` | `packages/excalidraw/CHANGELOG.md:432` |
| immediately / eventually / never undoable | `captureUpdate`, formerly `commitToHistory` | state of an update | See Lifecycles | `dev-docs/docs/@excalidraw/excalidraw/api/props/excalidraw-api.mdx:154`, `dev-docs/docs/@excalidraw/excalidraw/api/props/excalidraw-api.mdx:155`, `dev-docs/docs/@excalidraw/excalidraw/api/props/excalidraw-api.mdx:156` |
| duplicate | duplication, copy | operation | No definition found | `packages/excalidraw/CHANGELOG.md:165`, `dev-docs/docs/codebase/json-schema.mdx:72` |
| view mode | `viewModeEnabled` | state | "This prop indicates whether the app is in `view mode`" `dev-docs/docs/@excalidraw/excalidraw/api/props/props.mdx:207` | `packages/excalidraw/CHANGELOG.md:233` |
| non-interactive | inert, `interaction={false}` | state | "the editor becomes fully inert for the user" `packages/excalidraw/CHANGELOG.md:233` | |
| zen mode, grid mode | | state | No definition of effect found | `dev-docs/docs/@excalidraw/excalidraw/api/props/props.mdx:211`, `dev-docs/docs/@excalidraw/excalidraw/api/props/props.mdx:215` |
| active tool, tool lock | padlock, forced tool, toggle tool | state | "The forced tool behaves as if locked" `packages/excalidraw/CHANGELOG.md:223` | `dev-docs/docs/@excalidraw/excalidraw/api/props/excalidraw-api.mdx:396`, `packages/excalidraw/CHANGELOG.md:243` |
| viewport lock | scroll / zoom lock, overscroll | state | "locks the viewport to the resolved target" `packages/excalidraw/CHANGELOG.md:294` | |
| host app | host | role | "the implementation is specific to each host app" `dev-docs/docs/@excalidraw/excalidraw/faq.mdx:5` | `dev-docs/docs/@excalidraw/excalidraw/api/props/props.mdx:149`, `packages/excalidraw/CHANGELOG.md:2355` |

### Export and generation

| Term | Variants | Kind | Definition in the source's words | Also at |
| --- | --- | --- | --- | --- |
| export | save as image, export to backend | operation | No single definition; see Multiple meanings | `README.md:49`, `dev-docs/docs/@excalidraw/excalidraw/api/utils/utils-intro.md:7` |
| embedded scene | embed scene, `.excalidraw.png` | value | "Indicates whether scene data should be embedded in `svg/png`" `dev-docs/docs/@excalidraw/excalidraw/api/utils/export.mdx:196` | `packages/excalidraw/CHANGELOG.md:111`, `packages/excalidraw/CHANGELOG.md:664` |
| Mermaid diagram | | value | "paste a Mermaid definition and get shapes you can keep editing" `README.md:45` | `packages/excalidraw/CHANGELOG.md:341` |
| chart | | value | "paste spreadsheet data and get a bar, line or radar chart" `README.md:46` | |
| Generative AI | text to diagram, wireframe to code | operation | "text to diagram and wireframe to code" `README.md:62` | `README.md:105` |
| hand-drawn style | | thesis | "shapes, arrows and text that look sketched" `README.md:41` | `dev-docs/docs/@excalidraw/excalidraw/api/constants.mdx:15` |

### Commercial product (outside this repository)

| Term | Kind | Definition in the source's words |
| --- | --- | --- |
| Excalidraw+ | thesis, product | "the hosted workspace for teams, built on this editor" `README.md:99` |
| collection | entity | "Unlimited scenes, saved to the cloud: organized in collections" `README.md:101` |
| team workspace | entity | "access management, sharing with edit or view rights, read-only links and embeds" `README.md:102` |
| presentation | entity | "turn frames into slides, present them live" `README.md:104` |

## Lifecycles

### Element [E for the quotes, partial]

1. **Created:** constructed, duplicated, pasted or inserted from a library. A new instance gets a new time: "Duplicate, paste, or insert from a library | New time for the new instance" `dev-docs/docs/codebase/json-schema.mdx:72`.
2. **Edited:** creation time does not change: "Edit, change type while retaining the ID, capture, undo, or redo | Preserve the value" `dev-docs/docs/codebase/json-schema.mdx:75`.
3. **Deleted:** stays in the scene as a deleted element (`dev-docs/docs/@excalidraw/excalidraw/api/props/excalidraw-api.mdx:28`), and is left out of saved JSON: "`Deleted` elements as well as most properties from `AppState` are removed from the resulting JSON" `dev-docs/docs/@excalidraw/excalidraw/api/utils/utils-intro.md:11`.
4. **Restored from a file:** "Preserve the carried value; missing values become `null`" `dev-docs/docs/codebase/json-schema.mdx:74`.

Missing: when a deleted element disappears from the scene for good, and whether it is still sent to collaborators. The old helper kept deleted elements for syncing (`packages/excalidraw/CHANGELOG.md:2387`).

### Update and undo [E]

| State | Used for | What happens |
| --- | --- | --- |
| Immediately undoable | "Should be used for most of the local updates" `dev-docs/docs/@excalidraw/excalidraw/api/props/excalidraw-api.mdx:154` | recorded at once |
| Eventually undoable | "exceptions which are part of some async multi-step process" `dev-docs/docs/@excalidraw/excalidraw/api/props/excalidraw-api.mdx:155` | "being captured with the next `CaptureUpdateAction.IMMEDIATELY`" `dev-docs/docs/@excalidraw/excalidraw/api/props/excalidraw-api.mdx:155` |
| Never undoable | "such as remote updates or scene initialization" `dev-docs/docs/@excalidraw/excalidraw/api/props/excalidraw-api.mdx:156` | "will _never_ make it to the local undo / redo stacks" `dev-docs/docs/@excalidraw/excalidraw/api/props/excalidraw-api.mdx:156` |

### Frame membership of an arrow [E]

- **Joins:** the frame it is drawn from (`dev-docs/docs/codebase/frames.mdx:28`).
- **Stays:** "only while one of their ends is in it: bound to an element in the frame, or, unbound, inside it" `dev-docs/docs/codebase/frames.mdx:28`.
- **Leaves:** "An arrow bound only to elements outside the frame thus leaves it" `dev-docs/docs/codebase/frames.mdx:28`.
- Missing: how other elements enter and leave a frame. No document states it.

### Library item [partial]

`unpublished` is the default (`dev-docs/docs/@excalidraw/excalidraw/api/props/excalidraw-api.mdx:182`), `published` is the other status. No document read says who changes the status or what publishing requires. The library itself: installed from a URL, merged or replaced, cleared. "It is invoked with empty items when user clears the library" `dev-docs/docs/@excalidraw/excalidraw/api/props/props.mdx:145`.

### Sticky note size [E]

Text grows: "the font shrinks from the user's size down to a minimum, and only then does the note grow in height" `packages/excalidraw/CHANGELOG.md:136`. It "never shrinks below the height the user gave it" `packages/excalidraw/CHANGELOG.md:136`.

### Not described

No document read describes the lifecycle of a **collaboration session or room** (start, join, leave, end), of a **shareable link** (creation, expiry, deletion), or of a **scene** in browser storage (first save, replacement, loss).

## Rules

Scope: **P** product-wide policy, **E** one entity. Newest date known for the statement in brackets where the source gives one.

### Privacy, access and trust

| # | Rule | Binds | Scope | Note |
| --- | --- | --- | --- | --- |
| R1 | "the server can't read what you draw" `README.md:59` | scene, encryption | P | Stated for the hosted app |
| R2 | "export to a read-only link you can share with others" `README.md:61` | shareable link | P | |
| R3 | "The editor doesn't contact Google unless a host passes this provider" `packages/excalidraw/CHANGELOG.md:66` | font provider | P | 2026-11-27 |
| R4 | "By default, Excalidraw will try to download all the used fonts from the CDN" `dev-docs/docs/@excalidraw/excalidraw/installation.mdx:23` | fonts | P | Privacy-relevant default [I] |
| R5 | "By default we support a handful of well-known sites" `dev-docs/docs/@excalidraw/excalidraw/api/props/props.mdx:259`; "If you pass `true`, all URLs will be allowed" `dev-docs/docs/@excalidraw/excalidraw/api/props/props.mdx:259` | embeddable | P | |
| R6 | "Properly sanitize element `link` urls" `packages/excalidraw/CHANGELOG.md:1382` | element link | P | Changelog line, 0.16.0 |
| R7 | "Validate library install urls" `packages/excalidraw/CHANGELOG.md:672` | library | P | Changelog line, 0.18.0 |
| R8 | "Disable collab feature when running in iframe" `packages/excalidraw/CHANGELOG.md:1438` | collaboration | P | 2023; whether it still holds: [U] |
| R66 | "The Docker image is free of analytics and other tracking libraries" `dev-docs/docs/introduction/development.mdx:92` | self-hosting, privacy | P | |
| R67 | "At the moment, self-hosting your own instance doesn't support sharing or collaboration features" `dev-docs/docs/introduction/development.mdx:94` | self-hosting, sharing, collaboration | P | |

### Keeping work: saving, loading, data loss

| # | Rule | Binds | Scope | Note |
| --- | --- | --- | --- | --- |
| R9 | "autosaves to the browser" `README.md:60`; "works offline" `README.md:57` | scene | P | No interval or guarantee stated |
| R10 | "`Deleted` elements as well as most properties from `AppState` are removed from the resulting JSON" `dev-docs/docs/@excalidraw/excalidraw/api/utils/utils-intro.md:11` | saved file | P | |
| R11 | "Throws if blob doesn't contain valid scene data" `dev-docs/docs/@excalidraw/excalidraw/api/utils/utils-intro.md:67` | file, scene | E | |
| R12 | "This function will make sure all properties of element is correctly set and if any attribute is missing, it will be set to its default value" `dev-docs/docs/@excalidraw/excalidraw/api/utils/restore.mdx:64` | element | P | |
| R13 | "Do not strip unknown element properties on restore" `packages/excalidraw/CHANGELOG.md:686` | element, compatibility | P | 0.18.0 |
| R14 | "make sure there are no containers with non existent bound text element id and no bound text elements with non existent container id" `dev-docs/docs/@excalidraw/excalidraw/api/utils/restore.mdx:55` | text container | E | Only when `repairBindings` is asked for |
| R15 | "restoring an older file does not substitute its load time or last-update time" `dev-docs/docs/codebase/json-schema.mdx:67` | `created` | E | 2026-09-08 |
| R16 | "It may contain files that aren't referenced by any element, so if you're persisting the files to a storage, you should compare them against stored elements" `dev-docs/docs/@excalidraw/excalidraw/api/props/excalidraw-api.mdx:378` | files | P | Duty of the host |
| R17 | "From now on the host application is responsible for persisting the library to LocalStorage (or elsewhere)" `packages/excalidraw/CHANGELOG.md:2355` | library | P | 0.7.0 |
| R18 | "Load old library if migration fails" `packages/excalidraw/CHANGELOG.md:780` | library | E | 0.18.0 |
| R19 | "a user who worked on something can no longer open or edit it, and it appears empty without any explanation. The owner would be very annoyed by that" `context/changes/open-drawing-analysis/change.md:17` | scene | P | **Fork owner's priority**, not a statement of the product. The nearest thing to "never lose work silently" |
| R20 | "A drawing looks the same after a reload, and after saving and opening a file" `context/changes/refactor-opportunities/plan-brief.md:78` | scene | P | Success criterion of one change in this fork |

### Compatibility

| # | Rule | Binds | Scope | Note |
| --- | --- | --- | --- | --- |
| R21 | "A key is saved into documents, so it must never change" `packages/excalidraw/CHANGELOG.md:65` | font provider key | P | |
| R22 | "Any other key throws" `packages/excalidraw/CHANGELOG.md:65`; "keys without a dot are reserved" `packages/excalidraw/CHANGELOG.md:65` | font provider key | E | |
| R23 | "An export without a resolver for a font draws its text in a fallback font, and warns once on the console" `packages/excalidraw/CHANGELOG.md:67` | export, font | P | |
| R24 | "Such an arc is kept only to remember a `start` other than the default" `packages/excalidraw/CHANGELOG.md:35` | ellipse arc | E | A full sweep with the default start becomes `null` |
| R25 | "with the metrics from the catalog, so that every host lays the same text out the same way" `packages/excalidraw/CHANGELOG.md:66` | text, font | P | |

### Collaboration and undo

| # | Rule | Binds | Scope | Note |
| --- | --- | --- | --- | --- |
| R26 | "These updates will _never_ make it to the local undo / redo stacks" `dev-docs/docs/@excalidraw/excalidraw/api/props/excalidraw-api.mdx:156` | history, remote update | P | |
| R27 | "Such updates will never make it to the undo / redo stacks, regardless of the passed `captureUpdate` value" `dev-docs/docs/@excalidraw/excalidraw/api/props/excalidraw-api.mdx:150` | history, collaborators | P | For `collaborators` and unobserved app state |
| R28 | "ensure that existing restored elements reuse `version` (and increment it), and regenerate `versionNonce`" `dev-docs/docs/@excalidraw/excalidraw/api/utils/restore.mdx:46` | element version | E | |
| R29 | "Changing z-index of elements (sorting them below/above other elements) now updates their `version` and `versionNonce`" `packages/excalidraw/CHANGELOG.md:2369` | element version, order | E | |
| R30 | "Taking a font hover preview back … restores only what the preview changed on the text and its container" `packages/excalidraw/CHANGELOG.md:72` | text, collaborator | P | The reason given is a lost change: the old way "overwrote what a collaborator had changed meanwhile" `packages/excalidraw/CHANGELOG.md:72` |
| R31 | "nothing reaches the scene, history or collaborators until the drop; Escape cancels" `packages/excalidraw/CHANGELOG.md:140` | tool drag | E | |
| R32 | "Switching tools no longer creates undo-history entries" `packages/excalidraw/CHANGELOG.md:257` | history, tool | P | |
| R33 | "The collaborator must also be in `appState.collaborators`" `packages/excalidraw/CHANGELOG.md:149` | collaborator pointer | E | |
| R34 | "Make history local to a given Excalidraw instance" `packages/excalidraw/CHANGELOG.md:2372`; "Make library local to given excalidraw instance" `packages/excalidraw/CHANGELOG.md:2345` | history, library | P | 0.7.0 |

### Elements and relations

| # | Rule | Binds | Scope | Note |
| --- | --- | --- | --- | --- |
| R35 | "Frames should be ordered where frame children come first, followed by the frame element itself" `dev-docs/docs/codebase/frames.mdx:5` | frame, order | E | Weak rule: "If not ordered correctly, the editor will still function" `dev-docs/docs/codebase/frames.mdx:22` |
| R36 | "Frame children are clipped to their frame, and can't be hit (selected, hovered, box- or lasso-selected) outside of it" `dev-docs/docs/codebase/frames.mdx:26` | frame child | E | |
| R37 | "Arrows (with their labels) are the exception: they're never clipped" `dev-docs/docs/codebase/frames.mdx:28` | arrow, frame | E | 2026-10-31 |
| R38 | "moved, copied and deleted with it, but only while one of their ends is in it" `dev-docs/docs/codebase/frames.mdx:28` | arrow, frame | E | |
| R39 | "Do not delete frame children on frame delete" `packages/excalidraw/CHANGELOG.md:660` | frame | E | 0.18.0 |
| R40 | "a frame and its children aren't selected at the same time" `packages/excalidraw/CHANGELOG.md:125` | frame, selection | E | |
| R41 | "Do not bind text to container using text tool when it has text already" `packages/excalidraw/CHANGELOG.md:1536` | text container | E | 0.16.0; suggests one label per container [I] |
| R42 | "Don't allow binding text to images" `packages/excalidraw/CHANGELOG.md:1538` | label, image | E | 0.16.0 |
| R43 | "An end given just short of what it's bound to is extended onto it, and one beyond its binding area is unbound" `packages/excalidraw/CHANGELOG.md:306` | arrow binding | E | Programmatic creation |
| R44 | "a bound text isn't duplicated without its container" `packages/excalidraw/CHANGELOG.md:167` | duplicate, label | E | |
| R45 | "References to it from the remaining duplicates (bindings, `boundElements`, `frameId`) are cleared" `packages/excalidraw/CHANGELOG.md:167` | duplicate | E | |
| R46 | "New time for the new instance" `dev-docs/docs/codebase/json-schema.mdx:72` | duplicate, `created` | E | |
| R47 | "the background is never transparent (it falls back to the default yellow), the fill is solid, and the size is at least 75×75" `dev-docs/docs/@excalidraw/excalidraw/api/excalidraw-element-skeleton.mdx:304` | sticky note | E | The source itself says "Notes keep their invariants regardless of the properties you pass" `dev-docs/docs/@excalidraw/excalidraw/api/excalidraw-element-skeleton.mdx:304` |
| R48 | "its text and creation-date footer are always one color" `dev-docs/docs/@excalidraw/excalidraw/api/excalidraw-element-skeleton.mdx:279` | sticky note | E | |
| R49 | "it never shrinks below the height the user gave it" `packages/excalidraw/CHANGELOG.md:136`; "`height ≥ baseHeight`" `packages/excalidraw/CHANGELOG.md:137` | sticky note | E | |
| R50 | "the label never overlaps it; notes without a timestamp keep the band empty" `packages/excalidraw/CHANGELOG.md:142` | sticky note footer | E | |
| R51 | "The element's `x`, `y`, `width` and `height` stay those of the whole ellipse" `packages/excalidraw/CHANGELOG.md:34` | wedge | E | |
| R52 | "locked elements are skipped" `packages/excalidraw/CHANGELOG.md:125` | locked element, selection | E | Selection API; `includeLocked` overrides |

### Limits

| # | Rule | Binds | Scope | Note |
| --- | --- | --- | --- | --- |
| R53 | "The output is still limited to 2,147,483,648 pixels and 1,048,576 pixels per side" `packages/excalidraw/CHANGELOG.md:25` | PNG export | P | 2026-12-16 |
| R54 | "Set `config.allowLargeScene` to `true` to export a drawing over one billion pixels at 1×" `packages/excalidraw/CHANGELOG.md:25` | PNG export | P | |
| R55 | "PNG clipboard copies are limited to 40 megapixels after scaling and padding" `packages/excalidraw/CHANGELOG.md:26` | clipboard | P | |
| R56 | "JPEG always gets one" `packages/excalidraw/CHANGELOG.md:108` | export background | E | |
| R57 | "If more than 128 translations remain, the whole update appears immediately" `packages/excalidraw/CHANGELOG.md:156` | remote animation | P | Display only |
| R58 | "100 requests a day for text to diagram and wireframe to code, or bring your own key" `README.md:105` | AI | P | Excalidraw+ only; no limit is stated for the free app |
| R59 | "Bump max file size" `packages/excalidraw/CHANGELOG.md:726` | image or file | P | The number is not given: [U] |
| R60 | "Translations will be available on the app if they exceed a certain threshold of completion (currently 85%)" `dev-docs/docs/introduction/contributing.mdx:61` | translation | P | |

### Modes and host control

| # | Rule | Binds | Scope | Note |
| --- | --- | --- | --- | --- |
| R61 | "the `view mode` will be fully controlled by the host app, and users won't be able to toggle it from within the app" `dev-docs/docs/@excalidraw/excalidraw/api/props/props.mdx:207` | view mode, host | P | Same wording for zen mode `dev-docs/docs/@excalidraw/excalidraw/api/props/props.mdx:211`, grid `dev-docs/docs/@excalidraw/excalidraw/api/props/props.mdx:215`, name `dev-docs/docs/@excalidraw/excalidraw/api/props/props.mdx:229` |
| R62 | "It implies view mode (`appState.viewModeEnabled` reports `true` and cannot be unset while non-interactive)" `packages/excalidraw/CHANGELOG.md:233` | non-interactive | P | |
| R63 | "Enabling a tool does not enable user-driven tool _switching_" `packages/excalidraw/CHANGELOG.md:227` | tool | P | |
| R64 | "`image` cannot be forced (its activation opens the file picker)" `packages/excalidraw/CHANGELOG.md:223` | tool | E | |
| R65 | "Excalidraw package doesn't come with collaboration built in" `dev-docs/docs/@excalidraw/excalidraw/faq.mdx:5` | package, collaboration | P | A boundary, not an invariant |

### Observations from change folders (describe the code; not business rules)

These sentences record what the fork's analysis found. They are listed so that nobody mistakes them for intent.

- "Three failures while opening replace the stored drawing with an empty one" `context/changes/open-drawing-analysis/research.md:41`
- "Elements the editor cannot understand are dropped without telling the user, and the next autosave makes that permanent" `context/changes/open-drawing-analysis/research.md:42`
- "unknown _properties_ are kept for forward compatibility" `context/changes/open-drawing-analysis/research.md:271`, "but unknown _element types_ are not" `context/changes/open-drawing-analysis/research.md:271`
- 55 repair rules in tables, for example "an element whose frame does not exist leaves the frame" `context/changes/refactor-opportunities/plan.md:173` and "an arrow start link to an element that does not exist is removed" `context/changes/refactor-opportunities/plan.md:174`. The tables are at `context/changes/refactor-opportunities/plan.md:75`–`context/changes/refactor-opportunities/plan.md:104` and `context/changes/refactor-opportunities/plan.md:153`–`context/changes/refactor-opportunities/plan.md:177`.
- The research attributes two intents to history: "an empty drawing is valid" `context/changes/refactor-opportunities/research.md:68` and "we shouldn't kill the whole restore process" `context/changes/refactor-opportunities/research.md:90`. The original discussions were not opened here.

## Multiple meanings

Evidence for each meaning is cited; that it marks a boundary is inference [I].

| Word | Meanings | Boundary it suggests |
| --- | --- | --- |
| **version** | (1) "The version of the Excalidraw schema" `dev-docs/docs/codebase/json-schema.mdx:14`; (2) edit counter of an element (`dev-docs/docs/@excalidraw/excalidraw/api/utils/restore.mdx:46`); (3) "the current `scene` version" `dev-docs/docs/@excalidraw/excalidraw/api/utils/utils-intro.md:251`; (4) npm release (`packages/excalidraw/CHANGELOG.md:426`) | file format / sync / packaging |
| **files** | (1) image data by id (`dev-docs/docs/codebase/json-schema.mdx:18`); (2) the saved `.excalidraw` file (`dev-docs/docs/codebase/json-schema.mdx:7`) | scene content / saving |
| **link** | (1) web address on an element (`packages/excalidraw/CHANGELOG.md:125`); (2) element link inside a drawing (`dev-docs/docs/@excalidraw/excalidraw/api/props/props.mdx:149`); (3) shareable link to a scene (`README.md:61`) | element / navigation / sharing |
| **embed** | (1) web page on the canvas (`packages/excalidraw/CHANGELOG.md:1379`); (2) scene data inside a PNG or SVG (`dev-docs/docs/@excalidraw/excalidraw/api/utils/export.mdx:196`); (3) the editor inside another app (`README.md:33`) | element / export / integration |
| **lock** | (1) locked element (`packages/excalidraw/CHANGELOG.md:125`); (2) tool lock (`dev-docs/docs/@excalidraw/excalidraw/api/props/excalidraw-api.mdx:396`); (3) viewport lock (`packages/excalidraw/CHANGELOG.md:294`) | element / tools / navigation |
| **bind, bound** | (1) arrow to shape (`dev-docs/docs/@excalidraw/excalidraw/api/excalidraw-element-skeleton.mdx:358`); (2) text to container (`dev-docs/docs/@excalidraw/excalidraw/api/utils/restore.mdx:55`) | the same word for two relations |
| **frame** | (1) element holding children (`dev-docs/docs/codebase/frames.mdx:5`); (2) slide in Excalidraw+ (`README.md:104`); (3) size box for an export: "within a `width`/`height` frame" `packages/excalidraw/CHANGELOG.md:117` | canvas / presentation / export |
| **export** | (1) image or SVG (`README.md:49`); (2) JSON export, which a host can delay (`packages/excalidraw/CHANGELOG.md:400`); (3) making a shareable link: "export to a read-only link" `README.md:61` | rendering / saving / sharing |
| **library** | (1) reusable shapes (`README.md:47`); (2) the npm package: "updates made to the excalidraw library" `packages/excalidraw/CHANGELOG.md:1242` | product / packaging |
| **`created`** | (1) element creation time (`dev-docs/docs/codebase/json-schema.mdx:67`); (2) a field on library items (`dev-docs/docs/@excalidraw/excalidraw/api/props/excalidraw-api.mdx:206`), undefined in the docs | |
| **region** | (1) part of a drawing to export (`packages/excalidraw/CHANGELOG.md:117`); (2) UI layout slot (`packages/excalidraw/CHANGELOG.md:173`) | export / UI |
| **appState** | (1) a few scene settings stored in a file: "Only the scene settings a file stores are read from `appState`" `packages/excalidraw/CHANGELOG.md:100`; (2) the whole live editor state (`dev-docs/docs/@excalidraw/excalidraw/api/props/props.mdx:66`) | saved scene / running editor |
| **label** | (1) text bound to a shape or arrow (`dev-docs/docs/@excalidraw/excalidraw/api/excalidraw-element-skeleton.mdx:195`); (2) UI text (`dev-docs/docs/@excalidraw/excalidraw/api/children-components/welcome-screen.mdx:95`) | |
| **scene, drawing, diagram, document** | One idea, several words: scene (`dev-docs/docs/codebase/json-schema.mdx:7`), drawing (`README.md:49`), "Export an Excalidraw diagram" `packages/utils/README.md:29`, "The type of the Excalidraw document" `dev-docs/docs/codebase/json-schema.mdx:85` | No document states a preferred word |
| **collaborator, user** | "follow a collaborator" uses `userToFollow` in the same sentence (`packages/excalidraw/CHANGELOG.md:161`) | |
| **remote access modes** | view mode (`dev-docs/docs/@excalidraw/excalidraw/api/props/props.mdx:207`), non-interactive (`packages/excalidraw/CHANGELOG.md:233`), read-only link (`README.md:61`), view rights (`README.md:102`) | No document relates them to each other |

## Conflicting statements

Dates are from the text or, for undated pages, from `git log -1` on the file. A page's last commit date can be newer than the sentence.

| # | Older | Newer | Compare the code with |
| --- | --- | --- | --- |
| D1 | "Remove bound-arrows from frames" `packages/excalidraw/CHANGELOG.md:1268` (0.17.0, 2023) | "They still belong to their frame, so they're moved, copied and deleted with it" `packages/excalidraw/CHANGELOG.md:85` (2026-10-31), also `dev-docs/docs/codebase/frames.mdx:28` | newer. What the 2023 line covered exactly: [U] |
| D2 | `exportToCanvas`, `exportToBlob`, `exportToSvg` with options in `appState` (`dev-docs/docs/@excalidraw/excalidraw/api/utils/export.mdx:12`, `dev-docs/docs/@excalidraw/excalidraw/api/utils/export.mdx:102`, `dev-docs/docs/@excalidraw/excalidraw/api/utils/export.mdx:130`, `dev-docs/docs/@excalidraw/excalidraw/api/utils/export.mdx:189`; page last changed 2024-09-12) | "are replaced by a single `exportScene`" `packages/excalidraw/CHANGELOG.md:97` (2026-10-18) | newer |
| D3 | `scrollToContent` with default "All scene elements" `dev-docs/docs/@excalidraw/excalidraw/api/props/excalidraw-api.mdx:325` | "`target` is required and no longer defaults to the whole scene" `packages/excalidraw/CHANGELOG.md:284` (2026-07-03) | newer |
| D4 | prop `excalidrawAPI` (`dev-docs/docs/@excalidraw/excalidraw/api/props/props.mdx:8`, `dev-docs/docs/@excalidraw/excalidraw/api/props/excalidraw-api.mdx:1`) | "Renamed the `excalidrawAPI` prop to `onExcalidrawAPI`" `packages/excalidraw/CHANGELOG.md:336` (Unreleased) | newer |
| D5 | "handles initial library load if `getInitialLibraryItems` getter is supplied" `dev-docs/docs/@excalidraw/excalidraw/api/utils/utils-intro.md:225`; "In the future, we will be adding support for handling `library` persistence" `dev-docs/docs/@excalidraw/excalidraw/api/utils/utils-intro.md:247` | "Soft-deprecate `useHandleLibrary`'s `opts.getInitialLibraryItems` in favor of `opts.adapter`" `packages/excalidraw/CHANGELOG.md:638` (0.18.0) | newer |
| D6 | "Currently only flowcharts are supported" `dev-docs/docs/@excalidraw/mermaid-to-excalidraw/api.mdx:29` (page last changed 2024-08-26) | "Gantt charts, quadrant charts and timelines are converted to elements instead of an image" `packages/excalidraw/CHANGELOG.md:341` (Unreleased) | newer |
| D7 | `restore.mdx` documents `restore()` and `normalizeIndices` (`dev-docs/docs/@excalidraw/excalidraw/api/utils/restore.mdx:56`, `dev-docs/docs/@excalidraw/excalidraw/api/utils/restore.mdx:68`; page last changed 2025-02-28) | "still describes `restore()` and `normalizeIndices`, removed in #10597" `context/changes/open-drawing-analysis/research.md:267` | The newer source is this fork's analysis, not a product statement. No changelog line for the removal was found in the lines read or by searching "restore" and "normalizeIndices" |
| D8 | `refreshDimensions` "Defaults to `true`" `packages/excalidraw/CHANGELOG.md:2072` (0.13.0) | "Defaults to `false`" `dev-docs/docs/@excalidraw/excalidraw/api/utils/restore.mdx:66` | newer |
| D9 | `commitToHistory` | "Deprecated `commitToHistory` in favor of `captureUpdate`" `packages/excalidraw/CHANGELOG.md:581` (0.18.0) | newer; a renamed concept |

**Same source, unclear or contradictory [E]**

- `getNonDeletedElements` is described as "returns an array of `deleted` elements" `dev-docs/docs/@excalidraw/excalidraw/api/utils/utils-intro.md:173`. This contradicts its name; almost certainly a slip [I].
- Deleting a frame: arrows are "deleted with it" (`dev-docs/docs/codebase/frames.mdx:28`), while "Do not delete frame children on frame delete" `packages/excalidraw/CHANGELOG.md:660`. The documents do not say whether both hold, or whether the first only covers deleting a frame together with its content. **Open for the synthesis.**
- "Web-Embeds (alias iframe element)" `packages/excalidraw/CHANGELOG.md:1379` treats the two as one, while "embeddable & iframe elements stay interactive" `packages/excalidraw/CHANGELOG.md:233` names two.
- "Collaborative and end-to-end encrypted" describes the whole product (`README.md:33`), but both are features of the hosted app (`README.md:58`, `README.md:59`) and the package has no collaboration (`dev-docs/docs/@excalidraw/excalidraw/faq.mdx:5`). A reader of the first line alone would expect them in the package [I].

## Unknowns

Each was searched for in `README.md`, `dev-docs/docs/`, both changelogs, `CONTRIBUTING.md`, `AGENTS.md` and the two package READMEs.

1. **Definitions of the core nouns.** No sentence found that defines scene, element, frame, group, library, room or collaborator.
2. **Collaboration rules.** No statement found on who may join, edit or end a session, who wins when two people change the same element, or what happens to the local drawing on joining. Searched: room, reconcil, conflict, collaborator.
3. **Encryption scope.** Only R1. Nothing found on keys, on whether images and shareable links are covered, or on what the server can still see.
4. **Shareable links.** Nothing found on expiry, deletion or size. Searched: expir, share, read-only.
5. **Data loss.** No product promise found about full storage, unreadable drawings, two open tabs, or replacing a drawing when a link is opened. "Overwrite confirmation dialogs" `packages/excalidraw/CHANGELOG.md:1428` is a title without a rule. "Shareable links being merged with current scene data" `packages/excalidraw/CHANGELOG.md:2186` is listed as a fix, which implies that opening a link must not merge it into the current drawing [I].
6. **Unknown elements.** R13 covers unknown properties. No product statement found on elements of an unknown type.
7. **File format version.** `dev-docs/docs/codebase/json-schema.mdx:14` and `dev-docs/docs/codebase/json-schema.mdx:26` give the number; no rule found on when it changes or how newer files are treated.
8. **Library publishing.** Status values exist, the process and its conditions are not described.
9. **External documents** at plus.excalidraw.com and in linked pull requests were not opened and may answer several of these.

## Commands

- `cat -n`, `sed -n`, `head` on the documents above
- `grep -n '^## '` and `grep -niE <terms>` on `packages/excalidraw/CHANGELOG.md`, `README.md`, `dev-docs/docs/`
- `git log -1 --format=%as -- <file>` for page dates
- A temporary script outside the repository that checked every quotation in this file against its cited line
