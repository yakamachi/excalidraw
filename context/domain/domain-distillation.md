---
artifact: domain-distillation
created: 2026-12-29
repo_root: /home/yakamachi/Projects/excalidraw
code_scope: excalidraw-app/, firebase-project/, packages/{excalidraw,element,common,history,utils}/
head: e1c5e2191
dirty: untracked only (context/archive/, context/changes/README.md, context/changes/open-drawing-analysis/, context/domain/, context/foundation/, context/map/)
path_alias: "`api/` = `dev-docs/docs/@excalidraw/excalidraw/api/`"
documents: 0 requirements, 2 changelogs and 2 change folders as narrative (7 change files read, 1 by headings), about 30 reference, about 8 engineering
previous: none
evidence: context/domain/evidence/
glossary: context/domain/glossary.md
---

# Domain distillation: Excalidraw

## Summary

Excalidraw's domain is a **drawing** made of **elements** that people sketch, connect, keep, and share. There are two Core subdomains: **drawing on the canvas**, and **working together privately** (live rooms and shareable links, encrypted before they leave the browser). The report lists 41 Core and Supporting terms; 2 are missing in code: the *read-only* quality of a link, and the *presenter / viewer* roles. The code has a rich vocabulary for elements but no type for a room, a shareable link, a group or a label, which are only ids, flags and URL parts.

The strongest drift is about keeping work. The product "autosaves to the browser", yet three failures while opening a drawing end with an empty one saved over the user's work (D-01). That is candidate **#1**, because it is the only finding that destroys work. The second is that saved `.excalidraw` files carry elements the user deleted, although the documentation says they are removed (D-02).

Drift by fix side: **2 code, 2 docs, 5 decision**. Questions: **10**; the fork's owner settled the intent of six for this fork (see *Owner's review*).

## Ubiquitous language

Definitions are the sources' words. "No definition" means none was found in the documents read; the quote is then the nearest usage.

### Drawing on the canvas (Core)

| id | term | kind | definition (quoted) | source | in code | other names in code |
| --- | --- | --- | --- | --- | --- | --- |
| T-01 | scene | entity | No definition. "When saving an Excalidraw scene locally to a file" | `dev-docs/docs/codebase/json-schema.mdx:7` | `packages/element/src/Scene.ts:112` | drawing, canvas, content, DataState, project |
| T-02 | element | entity | No definition. "An array of objects representing excalidraw elements on canvas" | `dev-docs/docs/codebase/json-schema.mdx:16` | `packages/element/src/types.ts:265` | shape, object (in UI copy) |
| T-03 | deleted element | state | No definition. "Returns all the elements including the deleted in the scene" | `api/props/excalidraw-api.mdx:28` | `packages/element/src/types.ts:86` | `isDeleted` |
| T-04 | created | value | "A number is the client's wall-clock time in epoch milliseconds when this element instance was created" | `dev-docs/docs/codebase/json-schema.mdx:67` | `packages/excalidraw/data/restore/element.ts:289` | – |
| T-05 | linear element | value | "returns true if the element is `linear` type" | `api/utils/utils-intro.md:157` | `packages/element/src/types.ts:411` | line, arrow |
| T-06 | label | entity | "[`label`] property is required for text containers" | `api/excalidraw-element-skeleton.mdx:195` | `packages/element/src/types.ts:354` | bound text, text with container |
| T-07 | text container | entity | same quote as T-06 | `api/excalidraw-element-skeleton.mdx:195` | `packages/element/src/types.ts:347` | text-bindable container |
| T-08 | arrow binding | relation | "arrow binding, labeled arrows and elbow arrows" | `README.md:43` | `packages/element/src/types.ts:362` | `startBinding`, `boundElements` |
| T-09 | elbow arrow | value | No definition | `README.md:43` | `packages/element/src/types.ts:439` | – |
| T-10 | frame | entity | No definition. "Frame children are clipped to their frame" | `dev-docs/docs/codebase/frames.mdx:26` | `packages/element/src/types.ts:220` | frame-like |
| T-11 | belong to a frame | state | "They still belong to the frame they're drawn from" | `dev-docs/docs/codebase/frames.mdx:28` | `packages/element/src/types.ts:90` | `frameId`, frame children |
| T-12 | group | relation | No definition. "an element is selected with its group" | `packages/excalidraw/CHANGELOG.md:125` | `packages/element/src/types.ts:42` | `groupIds` |
| T-13 | locked element | state | "locked elements are skipped" | `packages/excalidraw/CHANGELOG.md:125` | `packages/element/src/types.ts:101` | `locked` |
| T-14 | sticky note | entity | "an always-filled note whose label auto-fits" | `api/excalidraw-element-skeleton.mdx:279` | `packages/element/src/types.ts:113` | note |
| T-15 | base height | value | "the user's height; `height ≥ baseHeight`" | `packages/excalidraw/CHANGELOG.md:137` | `packages/element/src/types.ts:120` | `baseHeight` |
| T-16 | font ceiling | value | "its label carries `baseFontSize` (the user's font ceiling" | `packages/excalidraw/CHANGELOG.md:137` | `packages/element/src/newElement.ts:386` | `baseFontSize` |
| T-17 | ink | value | "The note's `strokeColor` is its ink" | `api/excalidraw-element-skeleton.mdx:279` | `packages/element/src/stickyNote.ts:69` | `strokeColor` |
| T-18 | wedge | value | "only the wedge between the ellipse's centre and that arc is drawn" | `packages/excalidraw/CHANGELOG.md:34` | `packages/element/src/types.ts:154` | pie slice, arc, sweep |
| T-19 | flowchart node | role | "Nodes connected by plain (non-elbow) arrows now count as part of the flowchart too" | `packages/excalidraw/CHANGELOG.md:93` | `packages/element/src/types.ts:243` | – |
| T-20 | element link | value | "element links, which can be used to navigate to a particular element or a group" | `api/props/props.mdx:149` | `packages/element/src/elementLink.ts:81` | link to object |
| T-21 | embeddable | entity | "Introducing Web-Embeds (alias iframe element)" | `packages/excalidraw/CHANGELOG.md:1379` | `packages/element/src/types.ts:158` | web embed, iframe-like |

### Working together privately (Core)

| id | term | kind | definition (quoted) | source | in code | other names in code |
| --- | --- | --- | --- | --- | --- | --- |
| T-22 | live collaboration session | entity | "Whether live collaboration session is in effect" | `api/children-components/live-collaboration-trigger.mdx:10` | `excalidraw-app/collab/Collab.tsx:605` | room, collab, portal, share |
| T-23 | room | entity | No definition. "when leaving the room" | `packages/excalidraw/CHANGELOG.md:150` | `excalidraw-app/collab/Portal.tsx:42` | session; no type of its own |
| T-24 | collaborator | role | "The list of collaborators to be updated in the scene" | `api/props/excalidraw-api.mdx:67` | `packages/excalidraw/types.ts:140` | user, peer, client, member |
| T-25 | follow | operation | No definition. "asks to stop following a collaborator whenever it navigates" | `packages/excalidraw/CHANGELOG.md:161` | `packages/excalidraw/types.ts:195` | `UserToFollow` |
| T-26 | reconciliation | operation | No definition. "Export reconciliation" | `packages/excalidraw/CHANGELOG.md:756` | `packages/excalidraw/data/reconcile.ts:75` | – |
| T-27 | end-to-end encryption | policy | "the server can't read what you draw" | `README.md:59` | `packages/excalidraw/data/encryption.ts:50` | – |
| T-28 | shareable link | entity | "export to a read-only link you can share with others" | `README.md:61` | `excalidraw-app/data/index.ts:262` | share link, `#json=`, backend export |
| T-29 | read-only (of a link) | state | same quote as T-28 | `README.md:61` | **missing in code** (searched `read-?only (link\|scene\|share)` in `packages/`, `excalidraw-app/`; it is only UI copy) | – |
| T-30 | presenter, viewer | role | "force `laser` for the presenter, `selection` + `interaction={false}` for viewers" | `packages/excalidraw/CHANGELOG.md:223` | **missing in code** (searched both words in `packages/{excalidraw,element,common,history}`, `excalidraw-app/`; comments only) | – |

### Supporting

| id | term | kind | definition (quoted) | source | in code | other names in code |
| --- | --- | --- | --- | --- | --- | --- |
| T-31 | local-first | policy | "autosaves to the browser" | `README.md:60` | `excalidraw-app/data/LocalData.ts:124` | local save, browser storage |
| T-32 | `.excalidraw` file | value | "save the drawing as an `.excalidraw` JSON file, an open format" | `README.md:49` | `packages/excalidraw/data/json.ts:47` | JSON export, "Save to..." |
| T-33 | files | value | "Data for excalidraw `image` elements" | `dev-docs/docs/codebase/json-schema.mdx:18` | `packages/element/src/types.ts:547` | `BinaryFiles` |
| T-34 | restore | operation | "This function makes sure elements and state is set to appropriate values" | `api/utils/restore.mdx:90` | `packages/excalidraw/data/restore/elements.ts:45` | repair, normalize |
| T-35 | embedded scene | value | "Indicates whether scene data should be embedded in `svg/png`" | `api/utils/export.mdx:196` | `packages/excalidraw/types.ts:391` | drawing data |
| T-36 | library | entity | No definition. "reuse shapes from public libraries or your own" | `README.md:47` | `packages/excalidraw/data/library.ts:197` | personal library, Excalidraw library |
| T-37 | published / unpublished | state | "Default library item's `status` if not present" | `api/props/excalidraw-api.mdx:182` | `packages/excalidraw/types.ts:557` | submitted, installed |
| T-38 | wireframe to code | operation | "text to diagram and wireframe to code" | `README.md:62` | `packages/element/src/types.ts:225` | magic frame, AI Frame, diagram-to-code, `d2c` |
| T-39 | text to diagram | operation | same quote as T-38 | `README.md:62` | `packages/excalidraw/components/TTDDialog/types.ts:54` | TTD, chat |
| T-40 | view mode | state | "This prop indicates whether the app is in `view mode`" | `api/props/props.mdx:207` | `packages/excalidraw/actions/manager.tsx:129` | `viewModeEnabled` |
| T-41 | never undoable | state | "such as remote updates or scene initialization" | `api/props/excalidraw-api.mdx:156` | `packages/history/src/captureUpdate.ts:23` | `CaptureUpdateAction.NEVER` |

**Totals.** The evidence file lists 72 documented terms; this table has 41, some of them merged or split. Peripheral ones (font provider, element skeleton, binding area, host app, zen and grid mode, charts, Mermaid) are left to it. Missing in code: 1 state (T-29), 1 role (T-30), no entities. *Thesis* terms: "whiteboard", "hand-drawn style", "infinite canvas". Terms of the commercial product (collection, team workspace, presentation) live outside this repository.

**Code-only concepts**

- *searched in docs* (README, package READMEs, changelogs, `dev-docs/docs`), no hit: magic frame, draw to shape / autoshape, bucket fill, cardinality arrowheads, sloppiness.
- *not in the docs sample*: locked selection (`packages/excalidraw/types.ts:479`), pending erasure (`packages/element/src/types.ts:812`), syncable element (`excalidraw-app/data/syncable.ts:10`), idle state (`packages/common/src/constants.ts:733`), library submission (`packages/excalidraw/components/PublishLibrary.tsx:31`), AI allowance (`packages/excalidraw/components/TTDDialog/types.ts:21`).

## Multiple meanings and context boundaries

| id | word | meaning A (context, source) | meaning B (context, source) | suggested names |
| --- | --- | --- | --- | --- |
| B-01 | share | live session (collaboration, `excalidraw-app/share/ShareDialog.tsx:57`) | snapshot link (sharing, `packages/excalidraw/locales/en.json:467`) | live session / shareable link |
| B-02 | published | submitted by me for review (`packages/excalidraw/components/LibraryMenuHeaderContent.tsx:152`) | installed from a library link (`packages/excalidraw/data/library.ts:758`) | submitted / installed |
| B-03 | library | my collection (drawing, `packages/excalidraw/data/library.ts:197`) | authored package sent for review (publishing, `packages/excalidraw/locales/en.json:516`) | library / library submission |
| B-04 | lock | element cannot be selected (drawing, `packages/element/src/types.ts:101`) | tool stays active (tools, `packages/element/src/types.ts:713`); local saving paused (keeping, `excalidraw-app/data/LocalData.ts:122`) | locked element / tool lock / saving paused |
| B-05 | frame | element holding children (drawing, `packages/element/src/types.ts:220`) | encrypted batch of messages (collaboration, `excalidraw-app/collab/Collab.tsx:527`) | frame / message batch |
| B-06 | version | edit counter of an element (collaboration, `packages/element/src/types.ts:76`) | file format number (keeping, `packages/common/src/constants.ts:547`); timestamp of the last local save (`excalidraw-app/data/tabSync.ts:18`) | element version / format version / saved-at |
| B-07 | link | web address or element link on an element (drawing, `packages/element/src/types.ts:100`) | room link or shareable link (sharing, `excalidraw-app/data/index.ts:145`) | element's link / room link / shareable link |
| B-08 | export | image (rendering, `packages/excalidraw/scene/export.ts:1575`) | save to file (keeping, `packages/excalidraw/locales/en.json:246`); make a link (sharing, `excalidraw-app/data/index.ts:262`) | export image / save file / share link |
| B-09 | files | image data (drawing, `dev-docs/docs/codebase/json-schema.mdx:18`) | saved drawing (keeping, `dev-docs/docs/codebase/json-schema.mdx:7`) | image files / `.excalidraw` file |
| B-10 | appState | settings stored with a drawing (keeping, `packages/excalidraw/CHANGELOG.md:100`) | whole state of the running editor (`api/props/props.mdx:66`) | scene settings / editor state |

*bound* also covers two relations inside one context: arrow to shape, and label to container; `boundElements` stores both (`packages/element/src/types.ts:53`).

## Subdomains

| subdomain | class | concepts | why |
| --- | --- | --- | --- |
| Drawing on the canvas | **Core** | T-01 – T-21 | "An open source virtual whiteboard with a hand-drawn style" (`README.md:33`) |
| Working together privately | **Core** | T-22 – T-30 | "collaborative and end-to-end encrypted" (`README.md:33`). Core for the app only: the package "doesn't come with collaboration built in" (`dev-docs/docs/@excalidraw/excalidraw/faq.mdx:5`) |
| Keeping the drawing | Supporting | T-31 – T-34 | "Local-first" (`README.md:60`): needed and specific, but not what draws people in. A failure here still costs the most |
| Exporting images | Supporting | T-35, PNG, SVG, clipboard | A listed feature (`README.md:49`) |
| Shape library | Supporting | T-36, T-37 | A listed feature (`README.md:47`) |
| AI generation | Supporting | T-38, T-39 | A listed app feature (`README.md:62`) |
| Modes, undo and host control | Supporting | T-40, T-41 | "Customizable" (`README.md:51`) |
| Fonts, translations, analytics, error reports, embedding rules | Generic | – | Solved the same way elsewhere |

These goals are a value proposition; no measurable goal or success criterion exists in the repository.

## Invariants and policies

There is no data store that validates content: the only server-side rules in this repository are `firebase-project/firestore.rules` and `firebase-project/storage.rules`. "Data guard" in the gap column refers to that.

### Drawing, as something kept

| id | candidate | invariant (quoted) | source | status | guarded at | gap |
| --- | --- | --- | --- | --- | --- | --- |
| R-01 | keeping the drawing | "autosaves to the browser" | `README.md:60` | **contradicted** | saving: `excalidraw-app/data/LocalData.ts:144`; not while loading: `packages/excalidraw/components/App.tsx:4643` | A failed open is autosaved as an empty drawing (D-01). A failed save shows a banner only when storage is full (`excalidraw-app/data/LocalData.ts:102`); other errors go to the console |
| R-02 | keeping the drawing | "A drawing looks the same after a reload, and after saving and opening a file" | `context/changes/refactor-opportunities/plan-brief.md:78` (this fork's criterion for one change) | **declared** | `packages/excalidraw/data/restore/elements.ts:45` | Elements of an unknown type are dropped without a message (D-06) |
| R-03 | saved file | "`Deleted` elements as well as most properties from `AppState` are removed from the resulting JSON" | `api/utils/utils-intro.md:11` | **contradicted** | settings only: `packages/excalidraw/data/json.ts:58` | Elements are written as given (D-02) |
| R-04 | saved file | "Do not strip unknown element properties on restore" | `packages/excalidraw/CHANGELOG.md:686` | enforced | `packages/excalidraw/data/restore/element.ts:299` | None on the client; covers properties, not types |
| R-05 | saved file | "Throws if blob doesn't contain valid scene data" | `api/utils/utils-intro.md:67` | enforced | `packages/excalidraw/data/validate.ts:7` | The format version is not checked |
| R-06 | element | "restoring an older file does not substitute its load time or last-update time" | `dev-docs/docs/codebase/json-schema.mdx:67` | enforced | `packages/excalidraw/data/restore/element.ts:289` | – |

### Room

| id | candidate | invariant (quoted) | source | status | guarded at | gap |
| --- | --- | --- | --- | --- | --- | --- |
| R-07 | privacy policy | "the server can't read what you draw" | `README.md:59` | **contradicted** | rooms `excalidraw-app/data/firebase.ts:181`, messages `excalidraw-app/collab/Portal.tsx:209`, links `excalidraw-app/data/index.ts:269`, images `excalidraw-app/data/FileManager.ts:245` | Holds on every storage and collaboration path. Wireframe to code sends a readable image and texts (D-03) |
| R-08 | room | "These updates will _never_ make it to the local undo / redo stacks" | `api/props/excalidraw-api.mdx:156` | enforced | `excalidraw-app/collab/Collab.tsx:1142` | Other hosts must pass `NEVER` themselves |
| R-09 | stored room | *no documented rule:* who may change or delete a stored room | not found in the documents read | **undocumented** | `firebase-project/firestore.rules:5` | Anyone who knows the room id can overwrite or delete it, without the key or a sign-in |

### Shareable link

| id | candidate | invariant (quoted) | source | status | guarded at | gap |
| --- | --- | --- | --- | --- | --- | --- |
| R-10 | shareable link | "export to a read-only link you can share with others" | `README.md:61` | **declared** | no update call for an existing link was found in `excalidraw-app/data/index.ts` | The link's images accept writes from anyone (D-04). The scene backend is outside the repository |
| R-11 | shareable link | *no documented rule:* a shared drawing arrives with its images | not found in the documents read | **undocumented** | – | Failed uploads are collected and ignored; the user is told it worked (`excalidraw-app/data/firebase.ts:168`, `excalidraw-app/data/index.ts:302`) |

### Frame

| id | candidate | invariant (quoted) | source | status | guarded at | gap |
| --- | --- | --- | --- | --- | --- | --- |
| R-12 | frame | "Do not delete frame children on frame delete" | `packages/excalidraw/CHANGELOG.md:660` | **contradicted** | delete action: `packages/excalidraw/actions/actionDeleteSelected.tsx:42` | The eraser deletes the children (D-05). Deleting a frame together with other elements also does, by a later decision (commit `06201eeeb`) |
| R-13 | frame | "Frame children are clipped to their frame, and can't be hit (selected, hovered, box- or lasso-selected) outside of it" | `dev-docs/docs/codebase/frames.mdx:26` | **declared** | hit test: `packages/element/src/collision.ts:297`; clipping: `packages/element/src/frame.ts:468` | Box and lasso selection were not traced |
| R-14 | frame | "but only while one of their ends is in it" | `dev-docs/docs/codebase/frames.mdx:28` | **declared** | `packages/element/src/frame.ts:742` | Grouped arrows are left in the frame on purpose (`packages/element/src/frame.ts:739`); the document does not mention it |

### Sticky note

| id | candidate | invariant (quoted) | source | status | guarded at | gap |
| --- | --- | --- | --- | --- | --- | --- |
| R-15 | sticky note | "the background is never transparent (it falls back to the default yellow), the fill is solid, and the size is at least 75×75" | `api/excalidraw-element-skeleton.mdx:304` | enforced | `packages/element/src/newElement.ts:200`, `packages/element/src/newElement.ts:219` | A host's `updateScene` is not checked |
| R-16 | sticky note | "it never shrinks below the height the user gave it" | `packages/excalidraw/CHANGELOG.md:136` | enforced | `packages/element/src/stickyNote.ts:744` | Same as R-15 |

The sticky note is the best-modelled concept in the code: its invariants are named, live together, and are applied on creation and on restore.

### Label

| id | candidate | invariant (quoted) | source | status | guarded at | gap |
| --- | --- | --- | --- | --- | --- | --- |
| R-17 | label | "Do not bind text to container using text tool when it has text already" | `packages/excalidraw/CHANGELOG.md:1536` | **declared** | menu condition: `packages/excalidraw/actions/actionBoundText.tsx:149` | The action itself does not repeat the check (`packages/excalidraw/actions/actionBoundText.tsx:184`); the text tool path was not traced |
| R-18 | label | "make sure there are no containers with non existent bound text element id and no bound text elements with non existent container id" | `api/utils/restore.mdx:55` | **declared** | `packages/excalidraw/data/restore/relations.ts:33` | Runs only when the caller asks for `repairBindings`; incoming room updates do not |
| R-19 | label | "Don't allow binding text to images" | `packages/excalidraw/CHANGELOG.md:1538` | enforced | `packages/element/src/typeChecks.ts:257` | – |

### Library, export and access

| id | candidate | invariant (quoted) | source | status | guarded at | gap |
| --- | --- | --- | --- | --- | --- | --- |
| R-20 | library item | "Default library item's `status` if not present" (`"unpublished"`) | `api/props/excalidraw-api.mdx:182` | **declared** | `packages/excalidraw/data/library.ts:292` | Items loaded from storage default to `published` instead (`packages/excalidraw/data/library.ts:557`); see D-07 |
| R-21 | library | "Validate library install urls" | `packages/excalidraw/CHANGELOG.md:672` | enforced | `packages/excalidraw/data/library.ts:731` | Files can be imported from anywhere |
| R-22 | PNG export | "The output is still limited to 2,147,483,648 pixels and 1,048,576 pixels per side" | `packages/excalidraw/CHANGELOG.md:25` | enforced | `packages/excalidraw/scene/tiledPng.ts:50` | – |
| R-23 | clipboard | "PNG clipboard copies are limited to 40 megapixels after scaling and padding" | `packages/excalidraw/CHANGELOG.md:26` | enforced | `packages/excalidraw/scene/export.ts:1535` | – |
| R-24 | embeddable | "By default we support a handful of well-known sites" | `api/props/props.mdx:259` | enforced | `packages/element/src/embeddable.ts:602` | Re-check after a remote change of the link not established |
| R-25 | selection API | "locked elements are skipped" | `packages/excalidraw/CHANGELOG.md:125` | enforced | `packages/excalidraw/components/App.selection.ts:751` | Lock elsewhere is only a guard against selecting; see code-only rules |
| R-26 | collaboration | "Disable collab feature when running in iframe" | `packages/excalidraw/CHANGELOG.md:1438` | **declared** | `excalidraw-app/App.tsx:380` | Client-only by design |

### Code-only rules worth writing down

- **Newest edit wins.** The higher element version wins; on a tie, the lower nonce (`packages/excalidraw/data/reconcile.ts:23`).
- **Joining a room never mixes in the local drawing**, and content deleted before a room is opened is not sent to it, because it is "potentially sensitive user data" (`excalidraw-app/collab/Collab.tsx:694`, `excalidraw-app/collab/Collab.tsx:705`).
- **Content deleted during a session** is still shared for up to a day (`excalidraw-app/data/syncable.ts:17`).
- **Among several tabs the newest save replaces the whole drawing**; there is no merge (`excalidraw-app/App.tsx:602`).
- **Lock prevents selecting, not deleting.** Clear canvas (`packages/excalidraw/actions/actionCanvas.tsx:100`) and erasing another member of the group (`packages/excalidraw/eraser/index.ts:156`) delete locked elements.
- **An image over 4 MiB is refused**, but inserting measures the file and uploading measures its longer text form (`packages/excalidraw/components/App.tsx:10702`, `excalidraw-app/data/FileManager.ts:255`). An image of about 3–4 MiB can be inserted yet not shared (inference).
- **A room that cannot be loaded on joining is only logged** (`excalidraw-app/collab/Collab.tsx:1000`); someone alone in the room sees an empty canvas (inference).

## Model vs code drift

| id | the documents say (newest) | the code does | evidence (path:line) | consequence | fix |
| --- | --- | --- | --- | --- | --- |
| D-01 | "autosaves to the browser". This fork's owner: "a user who worked on something can no longer open or edit it, and it appears empty without any explanation. The owner would be very annoyed by that." | A failed `#url=` link, a failed `#json=` download after consent, and unreadable browser storage each yield an empty drawing, which autosave then stores. The two link failures show an error; unreadable storage shows nothing | docs `README.md:60`, `context/changes/open-drawing-analysis/change.md:17`; code `excalidraw-app/App.tsx:318`, `excalidraw-app/data/index.ts:225`, `excalidraw-app/data/localStorage.ts:54`; reproduced in tests: `context/changes/open-drawing-analysis/research.md:133` | The user's only copy can be lost. For `#url=` nobody asks first. Upstream issue #12567 (open, 2026-11-07) confirms the `#json=` case: lost in 10 of 10 forced failures in a new tab; in an open tab Undo restored it. How often it happens to users is unknown | **code** |
| D-02 | "`Deleted` elements … are removed from the resulting JSON" | Save actions receive deleted elements, and the writer stores what it gets. The clean-up existed until commit `c141960ad` (2025-11-25), a feature about arrows whose message gives no reason for removing it | docs `api/utils/utils-intro.md:11`; code `packages/excalidraw/data/json.ts:57`, `packages/excalidraw/actions/manager.tsx:171` | Whoever receives an `.excalidraw` file can read what its author deleted before saving; files also grow. Confirmed with a temporary test (2026-12-29, since deleted): a deleted text was still readable in the saved JSON | **code** |
| D-03 | "the server can't read what you draw". The app adds: "Your drawings are end-to-end encrypted so Excalidraw's servers will never see them." | Wireframe to code posts the frame as an image, plus its texts, to the AI backend without that encryption. The user starts it | docs `README.md:59`; copy `packages/excalidraw/locales/en.json:601`; code `excalidraw-app/components/AI.tsx:115`, `.env.production:12` | An absolute privacy promise has an exception that neither text names | **decision** (Q-01) |
| D-04 | "a read-only link" | The storage rules in the repository let anyone write the images of a shareable link | docs `README.md:61`; code `firebase-project/storage.rules:7`, `firebase-project/storage.rules:8` | A recipient could replace or delete images in someone else's shared drawing, if these rules are the deployed ones | **decision** (Q-02) |
| D-05 | "Do not delete frame children on frame delete" | Erasing a frame deletes its children; the delete key keeps them | docs `packages/excalidraw/CHANGELOG.md:660`; code `packages/excalidraw/components/App.tsx:10631`, `packages/excalidraw/actions/actionDeleteSelected.tsx:42` | Two ways to remove a frame give opposite results. The eraser fades the frame's contents while erasing (`packages/element/src/renderElement.ts:203`), which suggests it is intended | **decision** (Q-03) |
| D-06 | "A drawing looks the same after a reload, and after saving and opening a file"; unknown *properties* are kept | An element of an unknown *type* is dropped with no message. A room save restores the stored elements first, so an older client would remove it for everyone (inference) | docs `context/changes/refactor-opportunities/plan-brief.md:78`, `packages/excalidraw/CHANGELOG.md:686`; code `packages/excalidraw/data/restore/element.ts:541`, `excalidraw-app/data/firebase.ts:221` | Newer drawings lose content in older clients. Sticky notes are a current example: they are listed under "Unreleased" (`packages/excalidraw/CHANGELOG.md:136`), after the last release, 0.18.0 (`packages/excalidraw/CHANGELOG.md:426`) (inference, 0.18.0 not run) | **decision** (Q-04) |
| D-07 | `published` and `unpublished` exist, never defined | `published` is set after sending for review, for items installed from a link, and for stored items without a status | docs `api/props/excalidraw-api.mdx:182`; code `packages/excalidraw/components/LibraryMenuHeaderContent.tsx:152`, `packages/excalidraw/data/library.ts:758`, `packages/excalidraw/data/library.ts:557` | A user's own submitted shapes move under "Excalidraw Library", away from their personal ones | **decision** (Q-05) |
| D-08 | `restore()` and `normalizeIndices` are documented | Neither is exported or present; commit `6c908553a` (2026-01-04, #10597) refactored restore | docs `api/utils/restore.mdx:56`, `api/utils/restore.mdx:68`; code `packages/excalidraw/index.tsx:441` | Integrators follow a removed function | **docs** (later decision: `6c908553a`) |
| D-09 | `exportToCanvas`, `exportToBlob`, `exportToSvg`; prop `excalidrawAPI` | One `exportScene`; prop `onExcalidrawAPI` | docs `api/utils/export.mdx:12`, `api/props/props.mdx:8`; code `packages/excalidraw/index.tsx:449`, `packages/excalidraw/types.ts:961` | Same as D-08 | **docs** (later decisions: `packages/excalidraw/CHANGELOG.md:97`, `packages/excalidraw/CHANGELOG.md:336`) |

## Stale documents

| superseded | replaced by |
| --- | --- |
| `exportToCanvas`, `exportToBlob`, `exportToSvg` (`api/utils/export.mdx:12`) | "are replaced by a single `exportScene`" (`packages/excalidraw/CHANGELOG.md:97`) |
| `scrollToContent` defaults to "All scene elements" (`api/props/excalidraw-api.mdx:325`) | "`target` is required and no longer defaults to the whole scene" (`packages/excalidraw/CHANGELOG.md:284`) |
| prop `excalidrawAPI` (`api/props/props.mdx:8`) | "Renamed the `excalidrawAPI` prop to `onExcalidrawAPI`" (`packages/excalidraw/CHANGELOG.md:336`) |
| `getInitialLibraryItems` (`api/utils/utils-intro.md:225`) | "in favor of `opts.adapter`" (`packages/excalidraw/CHANGELOG.md:638`) |
| "Currently only flowcharts are supported" (`dev-docs/docs/@excalidraw/mermaid-to-excalidraw/api.mdx:29`) | "Gantt charts, quadrant charts and timelines are converted to elements instead of an image" (`packages/excalidraw/CHANGELOG.md:341`) |
| "returns an array of `deleted` elements" for `getNonDeletedElements` (`api/utils/utils-intro.md:173`) | Its own name says the opposite; probably a slip |

## Ranking

| # | candidate | kind | subdomain | status | related IDs | reason | done when |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | Drawing kept in the browser | aggregate | Keeping the drawing | contradicted | R-01, D-01 | Moved up from 3: the only finding that destroys work | After a failed `#url=`, a failed `#json=` and unreadable stored data, the stored text of the previous drawing is unchanged and the user has seen a message |
| 2 | Saved file without deleted content | policy | Keeping the drawing | contradicted | R-03, D-02 | Moved up from 4: every save can expose content the user removed | A drawing with one deleted element, saved to disk, gives a file in which that element's id does not occur |
| 3 | Privacy promise | policy | Working together privately | contradicted | R-07, D-03, Q-01 | Core promise, stated without exceptions | No text promises that the server never sees drawings unless that is true of every feature that sends one |
| 4 | Frame | aggregate | Drawing on the canvas | contradicted | R-12, R-13, R-14, D-05, Q-03 | Two removal paths disagree | One test per removal path states what happens to the children, and a document says the same |
| 5 | Stored room | undocumented exposure | Working together privately | undocumented | R-09, Q-06 | Open writes on shared data; the id is the only protection | A document states who may change or delete a stored room, and a write by anyone else is rejected |
| 6 | Shareable link | aggregate | Working together privately | undocumented, declared | R-10, R-11, D-04, Q-02, Q-10 | No type of its own; images can go missing or be replaced | A link whose image upload failed is not reported as complete, and a recipient's write to its images is rejected |
| 7 | Label (text and its container) | aggregate | Drawing on the canvas | declared | R-17, R-18 | Pairing stored on both sides, repaired only on some paths | After any load, paste or room update, no container points to a missing label and no label to a missing container |
| 8 | Opening newer drawings | policy | Keeping the drawing | declared | R-02, D-06, Q-04 | Silent, and possibly permanent for a whole room | Opening and saving a drawing with an unknown element type keeps that element, or the user is told before it is lost |
| 9 | Library item status | aggregate | Shape library | declared | R-20, D-07, B-02, Q-05 | One flag answers two questions | Each status value has one written meaning, and every place that sets it matches |

Enforced candidates (sticky note, PNG limits, embeds) need nothing and are not ranked.

**#1:** It moves up because a user's only copy of a drawing is overwritten, which no other finding does.
A bad link is enough, and for `#url=` nobody asks before replacing the content (`excalidraw-app/App.tsx:311`).
A guard against the same accident exists for the loading phase only (`packages/excalidraw/components/App.tsx:4643`), so the rule is known but incomplete.

## Owner's review (2026-12-29)

Decisions of this fork's owner after going through the report. They settle the intent for this fork only; upstream may decide otherwise. The *fix* column above keeps the original finding.

| about | decision | owner's reason |
| --- | --- | --- |
| Ranking | D-01 stays #1 | Losing work after spending time on it would make the owner stop using the tool: a tool that cannot be trusted cannot be used. How often it happens is unknown, and the README never promises that work cannot be lost; this is the owner's own standard |
| D-02 | Code problem, stays #2 | Removed things should be truly gone from a saved file, unless the docs explain why they are kept. Below D-01 because someone has to open the file as text to notice, while D-01 can happen to anyone |
| D-03 (Q-01) | Warn the user before sending to AI, and correct "servers will never see them" | The sentence is too strong |
| D-04 (Q-02) | Read-only should cover images too | Consistency: nothing else behind the link can be changed. The deployed rules are still unknown |
| D-05 (Q-03) | Keep the delete key and the eraser different, and explain the difference | Users can pick the behaviour they want, if a visual cue or description tells them |
| D-06 (Q-04) | Inform the user | They should be able to make the right decision when something cannot be loaded |
| D-07 (Q-05) | Keep own and installed items separate, with an option to view all | One mixed label would be confusing; the choice should be described and conscious |
| Lock (Q-09) | A locked element may still be deleted; describe this in the documentation | The owner accepts the current behaviour as long as it is explained. The documentation has not been changed yet |
| Subdomains | "Keeping the drawing" stays Supporting | People often finish with an exported image, so it is not why they choose the app; it still ranks first because of the damage when it fails |

Still open: Q-06, Q-07, Q-08, Q-10, and the deployed-rules part of Q-02. The owner will not send questions upstream, so those that need the upstream team stay open on purpose.

## Questions

| id | question | who can answer | unblocks |
| --- | --- | --- | --- |
| Q-01 | Does "the server can't read what you draw" include AI features the user starts, or should the promise name them as an exception? | product owner | R-07, D-03 |
| Q-02 | Should holders of a shareable link be able to write its images, and is a published link meant to be unchangeable? | product owner, with the owner of the Firebase project | R-10, D-04 |
| Q-03 | Should erasing a frame keep its children, as the delete key does? | editor maintainer | R-12, D-05 |
| Q-04 | What should an older client do with an element type it does not know: keep, warn or drop? | editor maintainer | R-02, D-06 |
| Q-05 | Does `published` mean "I submitted it" or "not mine"? | owner of the library feature | R-20, D-07, B-02 |
| Q-06 | Are the rules in `firebase-project/` the deployed ones? They leave rooms open to anyone with the id, and do not cover the `/migrations/` path used by the export to Excalidraw+ (`excalidraw-app/components/ExportToExcalidrawPlus.tsx:52`) | owner of the Firebase project | R-09, D-04 |
| Q-07 | Was the clean-up of deleted elements removed on purpose in #9670? If so, D-02 becomes a *docs* fix | author or reviewer of #9670 | R-03, D-02 |
| Q-08 | How long are rooms, links and their images kept? No code that deletes them was found in `excalidraw-app/` or `firebase-project/` | operator of the hosted app | R-09, R-10 |
| Q-09 | Is locking meant to protect an element from deletion and from other participants, or only from accidental selection? | product owner | R-25, T-13 |
| Q-10 | Should creating a link fail, or warn, when an image could not be uploaded? | product owner | R-11 |

For this fork, the fork's owner can decide the intent questions locally; the hosted service's facts need the upstream team.

## Unknowns and limitations

- **No requirements documents.** The model rests on a README, integration docs and a changelog. Several rules are changelog titles, which are short and may have had limits the title omits.
- **R-02 and part of D-01 rest on this fork's own notes**, not on an upstream product statement.
- **Behaviour comes from reading**, except D-01, which an earlier research session in this repository reproduced in simulated-browser tests, and D-02, confirmed with one temporary test in the same kind of environment.
- **Not visible here:** the relay server, the link, AI and library backends, Excalidraw+, deployed settings, and the external documentation at plus.excalidraw.com.
- **Searched lightly:** charts, clipboard, text editing, snapping, minimap, the stats panel, and most of the binding, ordering and duplication code. A missing rule there is an unknown, not "no rule".
- **Not settled:** whether the documented child-before-frame order (`dev-docs/docs/codebase/frames.mdx:5`) is maintained on every path; the document itself says the editor tolerates violations.
