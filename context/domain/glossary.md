---
artifact: domain-glossary
created: 2026-12-29
source: context/domain/domain-distillation.md
---

# Glossary: Excalidraw

Use these words in code, tests, commits and conversations. When a name in the code differs from the term, the term wins in new code; renaming old code is a separate decision.

## Drawing on the canvas

| term | means | name in code | don't call it |
| --- | --- | --- | --- |
| scene | The whole drawing: all its elements, plus the few settings stored with it | `Scene` | drawing, canvas, content, project (fine in UI copy, not for new names) |
| element | One thing on the canvas, such as a rectangle, arrow, text or image | `ExcalidrawElement` | shape, object, item |
| deleted element | An element that was removed but is still remembered, so undo and collaboration work | `isDeleted` | tombstone |
| created | When this copy of the element was made; unknown for old files | `created` | updated |
| element version | A counter that rises with each edit of an element | `version` | format version, release version |
| linear element | A line or an arrow | `ExcalidrawLinearElement` | – |
| label | Text that belongs to a shape or an arrow | `ExcalidrawTextElementWithContainer` | bound text; UI label |
| text container | The shape or arrow that holds a label | `ExcalidrawTextContainer` | bindable element (that is a target for arrows) |
| arrow binding | The link that keeps an arrow's end attached to a shape | `FixedPointBinding` | link, connection |
| elbow arrow | An arrow made of right-angled segments | `ExcalidrawElbowArrowElement` | – |
| frame | A named area that holds and clips elements | `ExcalidrawFrameElement` | iframe, message batch, viewport border |
| belong to a frame | To be a child of a frame and move with it | `frameId` | bound to a frame |
| group | Elements that are selected and moved together | `GroupId`, `groupIds` (no type of its own) | frame |
| locked element | An element that ordinary selection skips; it can still be deleted by some actions | `locked` | tool lock, saving paused |
| sticky note | An always-filled note whose label fits itself to the note | `ExcalidrawStickyNoteElement` | text box |
| base height | The height the user gave a note; it grows above it, never below | `baseHeight` | min height, `maxHeight` |
| font ceiling | The largest size a note's label may take | `baseFontSize` | font size |
| ink | The one color of a note's text and footer | `strokeColor` of the note | border color |
| wedge | The drawn part of an ellipse, like a slice of pie | `ExcalidrawEllipseArcElement` | arc (that is only its curve) |
| flowchart node | A shape connected to others by arrows | `ExcalidrawFlowchartNodeElement` | – |
| element's link | A web address, or a link to another element, attached to an element | `link` | room link, shareable link |
| element link | An address that leads to one element or group in a scene | `isElementLink` | link to object, link to shape |
| embeddable | A web page shown on the canvas | `ExcalidrawEmbeddableElement` | embed (also means a scene inside an image, or the editor in another app) |

## Working together privately

| term | means | name in code | don't call it |
| --- | --- | --- | --- |
| live collaboration session | The time during which people draw together in one room | `startCollaboration`, `isCollaboratingAtom` | share |
| room | The place a session happens, known by an id and a key | `roomId`, `roomKey` (no type of its own) | session, portal |
| room link | The address that lets someone join a room | `getCollaborationLinkData` | shareable link |
| collaborator | Another connected participant in the room | `Collaborator` | user, peer, client, member |
| follow | To keep your view on what one collaborator sees | `UserToFollow` | – |
| reconciliation | Merging two copies of a scene, element by element; the newest edit wins | `reconcileElements` | sync, overwrite |
| end-to-end encryption | Encrypting in the browser with a key the server never gets; AI requests are not covered today | `encryptData` | secure upload |
| shareable link | An address that opens a copy of a scene as it was when shared | `exportToBackend` | room link, export |
| read-only (link) | Opening the link cannot change what was shared | *missing in code* | view mode |
| presenter, viewer | The person showing the drawing, and those who only watch | *missing in code* | collaborator |

## Keeping and exporting

| term | means | name in code | don't call it |
| --- | --- | --- | --- |
| local-first | The scene is saved in the browser without a server | `LocalData` | offline mode |
| `.excalidraw` file | A scene saved as an open JSON file | `serializeAsJSON` | export, files |
| format version | The number of the file format | `VERSIONS` | element version |
| image files | The picture data that image elements point to | `BinaryFiles` | files, `.excalidraw` file |
| scene settings | The part of the editor's state that is stored with a scene | `cleanAppStateForExport` | appState (that is the whole editor state) |
| restore | Bringing loaded data to a valid, current shape | `restoreElements`, `restoreAppState` | import, load |
| embedded scene | Scene data hidden inside an exported image, so it can be edited again | `exportEmbedScene` | embeddable |
| export image | Making a PNG, SVG or JPEG from a scene | `exportScene` | save, share |

## Library

| term | means | name in code | don't call it |
| --- | --- | --- | --- |
| library | The user's collection of reusable elements | `Library` | npm package, library submission |
| library item | One reusable entry, made of one or more elements | `LibraryItem` | shape |
| library submission | A named set of items sent for public review | `PublishLibraryDataParams` | library, published library |
| published | Unsettled: the code uses it for "submitted by me" and "installed" | `LibraryItem.status` | say *submitted* or *installed* |

## Generation, modes and undo

| term | means | name in code | don't call it |
| --- | --- | --- | --- |
| wireframe to code | Turning a frame's content into a web page with AI | `ExcalidrawMagicFrameElement` | magic frame, AI frame, diagram-to-code, d2c |
| text to diagram | Turning a written request into elements with AI | `TTDDialog` | chat, TTD |
| view mode | The editor shows the scene but the user cannot edit it | `viewModeEnabled` | read-only link |
| tool lock | The chosen tool stays active after use | `activeTool.locked` | locked element |
| never undoable | A change that never enters this user's undo history, such as a collaborator's edit | `CaptureUpdateAction.NEVER` | – |
