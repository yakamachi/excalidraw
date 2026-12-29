# Evidence: rules guarded in the code

**Question answered:** which business rules does the code guard, where, and how strictly. Head `e1c5e2191`.

**How to read it.**
- Rule wording is this author's paraphrase, so it is **inference**, unless it is in double quotes (the source's own words). The `path:line` next to it is **evidence**, read in this session. Behaviour derived by combining several places is marked **(inference)**.
- Path prefixes: `app/` = `excalidraw-app/`, `ed/` = `packages/excalidraw/`, `el/` = `packages/element/src/`, `common/` = `packages/common/src/`, `history/` = `packages/history/src/`. `firebase-project/` is written in full.
- Strictness: *hard (data)* = enforced by the storage rules; *hard (app)* = no bypass found inside the client on the paths listed; *soft* = a bypass is shown or the check is only on some paths; *client-only* = UI-level check.
- **Where state lives.** The drawing being edited, the local library and preferences live on the client by design, so for them "client-only" is not a defect by itself. Rooms, share links and uploaded images live on a server; there a client check protects nobody from another client. The only server-side rules in this repository are the two Firebase rules files.

**Layers searched:** storage rules (`firebase-project/`), web app (`excalidraw-app/`: data, collab, share, components, App), editor (`packages/excalidraw/`: App, actions, data, restore, library, AI dialogs, imperative API), `packages/element`, `packages/common`, `packages/history`, `packages/utils` (only `src/index.ts` and `src/shape.ts`: re-exports, no guard found there).

**Patterns used:** `throw`, `window.confirm`, `openConfirmModal`, `window.alert`, `errorMessage`, `predicate`, `return false`, `viewMode`, `.locked`, `includeLockedElements`, `maxFileSizeBytes`, `LIBRARY_DISABLED_TYPES`, then reading the write and read paths found.

**Not covered, or only skimmed:** `ed/charts/` (failure reasons only), `ed/wysiwyg/` (submit path only), most of `el/binding.ts`, `el/frame.ts`, `el/zindex.ts`, `el/duplicate.ts`, `el/flowchart.ts` and `el/stickyNote.ts`; `ed/components/Stats`, the element-type conversion popup, minimap, `ed/clipboard.ts`, `ed/data/encode.ts`, `ed/data/image.ts`, the renderer. Tests were not used as evidence. Not searched: `packages/math`, `packages/fractional-indexing`, `packages/laser-pointer`, `packages/sloppy`, `examples/`, `scripts/`. Code of the socket relay, share-link, AI and library backends is not in this repository.

## Guarded rules

### Access to stored drawings (rooms, share links, images)

| rule (in plain words) | guarded at (layer: path:line) | paths covered | strictness | failure handling |
|---|---|---|---|---|
| Nobody can list stored drawings ("otherwise anyone can delete anyone else's drawing") | storage: `firebase-project/firestore.rules:6-7` | all Firestore documents | hard (data) | generic error |
| Anyone who knows a document id may read, overwrite or delete it: `allow get, write: if true` | storage: `firebase-project/firestore.rules:4-5` | all Firestore documents; no sign-in, content or version check | absence of a guard: the id is the only protection (inference) | n/a |
| Images can be stored only under a room or a share link | storage: `firebase-project/storage.rules:4-9` | Firebase Storage; within these paths get and write are open, with no size, type or immutability rule | hard (data) for the location only | generic error |
| Only holders of the link can read a drawing: it is encrypted before upload | app: `app/data/index.ts:267-274` (share link), `app/data/firebase.ts:176-188` (room), `app/data/FileManager.ts:245-253` (images), `app/collab/Portal.tsx:205-223` (messages) | all uploads found | hard (app) | see failure table |
| The decryption key never goes to the server ("in order to never send it to the server") | app: `app/data/index.ts:297-299`; error reports drop the hash `app/sentry.ts:40-42` | share link, room link, error report URL | hard (app) | n/a |
| A room link must carry a key of exactly 22 characters | app: `app/data/index.ts:152-160` | opening a room link; `isCollaborationLink` (`:147-150`) does not check the length | client-only | named error (alert), then falls back to the local drawing |

### Share links (snapshots)

| rule | guarded at | paths covered | strictness | failure handling |
|---|---|---|---|---|
| An empty drawing cannot be shared as a link | app: `app/App.tsx:784-786` | share dialog; `exportToBackend` itself (`app/data/index.ts:262`) does not check | client-only | named error |
| Shared data contains only server-safe settings, and images are not in the JSON | app: `ed/data/json.ts:58-66`, allowlist `ed/appState.ts:215-392` | share link, Excalidraw+ export | hard (app) | silently corrects (strips) |
| An image over 4 MiB (measured on its base64 text) cannot be uploaded | app: `app/data/FileManager.ts:243,255-261`; limit `app/app_constants.ts:10-11` | share link, room, Excalidraw+ | client-only for server state | share link: named error replaced by a generic one (`app/data/index.ts:316-319`) |
| Opening a share link must not replace a local drawing without consent | app: `app/App.tsx:252-261`, declined at `:302-303` | `#json=` and `?id=`; not asked if the local drawing is empty | client-only, state local by design | prompt |
| The same for a drawing opened by `#url=` | app: `app/App.tsx:311-317` | **only when the download succeeds**; see "Writers that work against a guard" | soft | named error, drawing not kept |

### Collaboration room

| rule | guarded at | paths covered | strictness | failure handling |
|---|---|---|---|---|
| One room at a time per tab | app: `app/collab/Collab.tsx:615-617` | start and join | hard (app) | swallowed silently (returns null) |
| Joining a room never mixes in the local drawing ("don't merge it with current scene data") | app: `app/collab/Collab.tsx:694-696`; local saving paused `:640`, enforced `app/data/LocalData.ts:151,170-172` | join | hard (app) | n/a |
| Content deleted before a room is opened is not exposed to it ("potentially sensitive user data") | app: `app/collab/Collab.tsx:698-713` | starting a room | hard (app) | silently corrects |
| Content deleted **during** a session is still sent and stored for up to 24 h | app: `app/data/syncable.ts:13-23`, `app/app_constants.ts:8` | broadcast `app/collab/Portal.tsx:343-353`, save `app/data/firebase.ts:221-230`, load `:264-268` | hard (app) | silently corrects (older ones filtered) |
| Invisibly small elements are not shared | app: `app/data/syncable.ts:22`; definition `el/sizeHelpers.ts:51-70` | same paths | hard (app) | silently corrects |
| "what was made for one room is never sent to the next" | app: `app/collab/Portal.tsx:211-215,266-270`; late messages dropped `app/collab/Collab.tsx:898-900,921-925` | send and receive | hard (app) | swallowed silently (intended) |
| The first message to a newcomer must be the complete scene | app: `app/collab/Portal.tsx:336-338` | broadcast | hard (app) | throws |
| A newcomer accepts one initial scene only | app: `app/collab/Collab.tsx:733-748` | receive | hard (app) | swallowed silently |
| Concurrent edits: the higher version wins, on a tie the lower nonce; an element being resized or created locally is never overwritten | editor: `ed/data/reconcile.ts:23-46`; elements missing remotely are kept `:104-110` | receive, save, load, resync | hard (app); versions are supplied by the sender and not verified (inference) | silently corrects |
| Saving a room merges with what is stored instead of overwriting it | app: `app/data/firebase.ts:209-241` | room save | hard (app); soft against another client, because the storage rules accept any write | see failure table |
| A collab message may unpack to at most 64 MiB of text, and must be a list | editor: `ed/collabMessageFormat.ts:77-95,126-129` | receive, second message format | hard (app) | alert, message dropped |
| Collaborators' changes never enter my undo history | convention: `history/captureUpdate.ts:15-23`, used at `app/collab/Collab.tsx:1140-1144` | the app's remote updates | soft: another host must pass `NEVER` itself, the default is `EVENTUALLY` (`ed/components/App.tsx:5076-5175`) | n/a |
| The viewport follows only the person chosen, and two people never follow each other | app: `app/collab/Collab.tsx:825-835`; ends when they leave `:1225-1229` | receive | hard (app) | logs and continues |
| Leaving the page is blocked while room changes or images are unsaved | app: `app/collab/Collab.tsx:341-363` | page close; can be disabled by `VITE_APP_DISABLE_PREVENT_UNLOAD` `:355` | client-only | browser prompt |
| Collaboration is unavailable when embedded in an iframe | app: `app/App.tsx:380` | UI | client-only | hidden |

There are **no roles or permissions**: none was found in `app/collab/` and `app/data/`. Every member can change or delete every element. Name and socket id are self-declared in the message (`app/collab/Collab.tsx:775-805`).

### Local drawing (on the client by design)

| rule | guarded at | paths covered | strictness | failure handling |
|---|---|---|---|---|
| A drawing still loading must not overwrite the saved one ("override whatever is in localStorage") | editor: `ed/components/App.tsx:4643-4650` | change notification | hard (app) | n/a |
| Local saving stops while the tab is hidden or in a room | app: `app/data/LocalData.ts:151,170-172` | all local saves | hard (app) | swallowed silently (intended) |
| Deleted elements are not kept in browser storage | app: `app/data/LocalData.ts:90-93` | local save | hard (app) | silently corrects |
| A local image unused for 24 h is deleted | app: `app/data/LocalData.ts:53-71`, triggered `app/App.tsx:550-554` | page load without external drawing or room | hard (app) | n/a |
| Among several tabs the newest saved version wins, for the whole drawing | app: `app/App.tsx:602-630`, `app/data/tabSync.ts:12-15` | on focus | hard (app), no merge | silently corrects |
| At most 10 AI chats are kept | editor: `ed/components/TTDDialog/useTTDChatStorage.ts:129-134` | chat save | hard (app) | silently corrects (oldest dropped, inference) |

### Files: open, save, export

| rule | guarded at | paths covered | strictness | failure handling |
|---|---|---|---|---|
| A file is a drawing only if its type is `excalidraw` with a list of elements (or none) and an object of settings; the version is not checked | editor: `ed/data/validate.ts:7-27`, used `ed/data/blob.ts:143-201` | open, drop, `#url=` | hard (app) | named error |
| Opening a file asks before replacing a non-empty drawing | editor: `ed/actions/actionExport.tsx:423-487` | menu and shortcut; **drag-and-drop does not ask** | soft | prompt; failure keeps the drawing and shows an error |
| Only one save runs at a time | editor: `ed/actions/actionExport.tsx:285-288,365-368` | save, save as | hard (app) | swallowed silently |
| An export must not overwrite a file changed meanwhile | editor: `ed/data/filesystem.ts:137-147` | stoppable PNG export with a file picker | hard (app) | named error |
| An empty drawing cannot be exported as an image | editor: `ed/data/index.ts:143-145` | PNG, SVG, clipboard | hard (app) in this function | named error |
| An image export has a maximum size | editor: `ed/data/index.ts:205-217`, `ed/data/blob.ts:250-253` | PNG, clipboard | hard (app) | named error |
| Images only used by deleted elements are not written to a file | editor: `ed/data/json.ts:29-45` | save to file | hard (app) | silently corrects |

### Restoring data from any source

| rule | guarded at | paths covered | strictness | failure handling |
|---|---|---|---|---|
| Unknown or broken elements do not enter the drawing | editor: `ed/data/restore/elements.ts:68-84`, unknown types `ed/data/restore/element.ts:541-545` | file, storage, link, room; **not** the public `updateScene` | soft | logs and continues (error) / swallowed silently (unknown type) |
| Element ids are unique | editor: `ed/data/restore/elements.ts:99-102` | restore | soft (`updateScene`) | silently corrects |
| Element order is always valid | element: `el/fractionalIndex.ts:175-235`, `el/Scene.ts:275-313` | restore and every scene replacement | hard (app) | silently corrects; throws only in development and tests |
| Lines beyond 75,000 px are removed | editor: `ed/data/restore/element.ts:57-88` | restore | soft | logs and continues |
| Links between elements are consistent (label-container, arrow-shape, child-frame) | editor: `ed/data/restore/relations.ts:33-159`, `ed/data/restore/elements.ts:111-163` | only when `repairBindings` is passed; room updates (`app/collab/Collab.tsx:1078`) do not pass it | soft | silently corrects |
| Imported settings are cleaned: "imported data is untrusted" | editor: `ed/data/restore/appState.ts:119-168,216-234`, zoom and grid `:267-284` | restore | soft | silently corrects |

### Elements

| rule | guarded at | paths covered | strictness | failure handling |
|---|---|---|---|---|
| A locked element cannot be selected, erased or connected to | `el/selection.ts:26-27`, `ed/eraser/index.ts:101-103`, `ed/lasso/utils.ts:67,293`, `ed/actions/actionSelectAll.ts:37`, binding `el/typeChecks.ts:184-190,201-207` (only where the caller excludes locked ones; the default includes them), `ed/components/App.tsx:6272,6700,7516`, host selection API `ed/components/App.selection.ts:736-756` | pointer, select all, lasso, eraser, binding | soft | swallowed silently |
| Deletion marks an element as deleted | `ed/actions/actionDeleteSelected.tsx:80`, eraser `ed/components/App.tsx:10628-10639` | delete, eraser | hard (app) on these paths | n/a |
| Deleting only frames keeps their content | `ed/actions/actionDeleteSelected.tsx:42-49,83-87` | delete action; **erasing a frame deletes its content** (`ed/components/App.tsx:10631`) | soft | n/a |
| A frame cannot contain a frame | `el/frame.ts:502-509,605-611`; wrapping `ed/actions/actionFrame.ts:354-360` | drawing, dragging into, wrapping | soft (`updateScene`, restore checks only that the frame exists) | swallowed silently |
| A group has at least 2 elements, and not a frame together with its children | `ed/actions/actionGroup.tsx:80-84,92-110` | group action, checked again on execution | hard (app) on this path | swallowed silently |
| A shape has one label, and only certain shapes can have one | `ed/actions/actionBoundText.tsx:149-175`, types `el/textElement.ts:647-658` | bind action | soft: `perform` (`:184-200`) does not repeat the check | hidden |
| An empty text does not stay on the canvas | `ed/components/App.text.ts:352-356`, `ed/data/restore/element.ts:374-380` | end of editing, restore | hard (app) on these paths | silently corrects |
| A sticky note is always filled, its label never transparent, label size at most 512 | `el/stickyNote.ts:69-83,381-386`, `ed/data/restore/relations.ts:170-216`, constants `common/constants.ts:354-356` | colour and size picks, restore | hard (app) on these paths | silently corrects |
| Zoom is between 10% and 3000% | `common/constants.ts:514-515`, `ed/data/restore/appState.ts:267-284` | restore | not fully traced | silently corrects |
| Undo and redo are blocked during an unfinished gesture | `ed/actions/actionHistory.tsx:33-66` | undo, redo | hard (app) | swallowed silently |

### Images, web links and embedded pages

| rule | guarded at | paths covered | strictness | failure handling |
|---|---|---|---|---|
| Only supported image types, up to 4 MiB of file size (a host can change it) | `ed/components/App.tsx:10655,10702-10707`, default `ed/appState.ts:438-439` | user inserts an image; public `addFiles` (`ed/components/App.tsx:5023-5071`) checks neither | soft | named error, placeholder removed `:10979-10986` |
| Web links are cleaned of dangerous addresses | `common/url.ts:5-37`; restore `ed/data/restore/element.ts:290`; on click `ed/components/App.tsx:6774` | open, restore | hard (app) | silently corrects (`about:blank` for an invalid embed address) |
| Only pages from an allowlist are embedded (a host can replace the list) | `el/embeddable.ts:139-157,602-635`; insert `ed/components/App.clipboard.ts:261-268`, drop `ed/components/App.tsx:11148-11153`, link edit `ed/components/hyperlink/Hyperlink.tsx:173-181`, render `ed/components/App.tsx:1747-1758,1817-1820` | insert, edit, render | hard (app); result cached per element (`:1750`), re-check after a remote link change not established | toast, not displayed |
| AI-generated pages run in a sandbox with a content policy | `el/embeddable.ts:179-200`, `ed/components/App.tsx:1861-1868,1924-1930` | render | hard (app) | n/a |

### Library

| rule | guarded at | paths covered | strictness | failure handling |
|---|---|---|---|---|
| Images, embedded pages and AI pages cannot be library items | `common/constants.ts:673-677`; `ed/actions/actionAddToLibrary.ts:22-32`, `ed/components/LibraryMenu.tsx:95-101` | adding by a user | soft: library import and `updateLibrary` (`ed/data/library.ts:287-349`) do not check | named error |
| Libraries are installed only from `excalidraw.com` or the official repository | `ed/data/library.ts:54-58,497-528`, used `:731` | install link | hard (app) on this path; a file can be imported from anywhere | throws, error shown |
| A library link from another editor asks first | `ed/data/library.ts:741,753-760` | install link; dropping a library file does not ask (`ed/components/App.tsx:11245-11250`) | client-only | prompt |
| The same item is not added twice | `ed/data/library.ts:122-157` | merge | hard (app) | silently corrects |
| A published item needs a name | `ed/components/PublishLibrary.tsx:277-290` | publish form | client-only; server check unknown | named error |

### Excalidraw+ and AI

| rule | guarded at | paths covered | strictness | failure handling |
|---|---|---|---|---|
| The local drawing is handed only to the Excalidraw+ origin with a valid signed token | `app/ExcalidrawPlusIframeExport.tsx:89-151,158-176` | iframe export | hard (app); expiry is checked only if the token has one `:144` | named error |
| An AI prompt has 3 to 10,000 characters | `ed/components/TTDDialog/hooks/useTextGeneration.ts:27-28,108-130` | text to diagram | client-only; server check unknown | named error (length) |
| No request when the AI limit is used up | same file `:108-130`, server answer 429 `:210-236`; `app/components/AI.tsx:121-137` | AI features | client-only here, the limit itself is on the server | blocked silently / named error on 429 |

## Soft and client-only rules

1. **Lock is an interaction rule, not data protection.** Bypasses: *Clear canvas* deletes locked elements (`ed/actions/actionCanvas.tsx:96-125`); deleting a frame together with other elements, or erasing a frame, deletes its locked children (`ed/actions/actionDeleteSelected.tsx:45-49`, `ed/components/App.tsx:10631`); erasing one member of a group takes the whole group without a lock check (`ed/eraser/index.ts:156-165`); the delete action has no lock check (`ed/actions/actionDeleteSelected.tsx:32-89`); other participants' updates and `updateScene` ignore it. The state is on the client by design, but in a room lock does not protect against other members.
2. **View mode is a UI rule.** Shortcuts are filtered (`ed/actions/manager.tsx:129-131`), but `executeAction` checks neither view mode nor `predicate` (`:151-177`), and `updateScene` has no such check. By design for the host; a viewer in view mode is not prevented from editing on a data level.
3. **The confirmation for clearing the canvas is in the dialog** (`ed/components/ActiveConfirmDialog.tsx:20-31`), not in the action (`ed/actions/actionCanvas.tsx:96-125`). Same for resetting the library (`ed/components/LibraryMenuHeaderContent.tsx:60-78`).
4. **Data given through the public API is trusted.** `updateScene` does not restore or validate elements (`ed/components/App.tsx:5076-5175`); `addFiles` does not check size or type (`:5023-5071`).
5. **Two different "4 MiB" image limits.** Insert measures file bytes (`ed/components/App.tsx:10702`), upload measures base64 text (`app/data/FileManager.ts:243,255`), about 4/3 larger. An image of roughly 3 to 4 MiB can be inserted but not shared, and one such image fails the whole batch (inference). The constant says it "should be aligned with MAX_ALLOWED_FILE_BYTES" (`app/app_constants.ts:10-11`); in `packages/` and `excalidraw-app/` that name occurs only in this comment.
6. **All limits on server-side state are client-only as far as this repository shows** (image size, empty link, 24 h of deleted content, merge on save): the storage rules accept any write to a known id.

## Writers that work against a guard

1. **A broken `#url=` link replaces the local drawing without asking.** The consent prompt comes after the download (`app/App.tsx:311-317`). If the download or parsing fails, the function returns a scene with only an error message (`:318-326`); it is then applied as an empty list of elements (`:583-592` when the hash changes, `ed/components/App.tsx:3742` on page load). The next change notification saves it locally (`app/App.tsx:734-735`), so the stored drawing is lost (inference, not run). On a hash change, undo can restore it until the page is closed (inference: `IMMEDIATELY`, `:591`).
2. **A share link that fails to load does the same after consent.** `importFromBackend` alerts and returns `{}` (`app/data/index.ts:223-226,251-255`), which becomes an empty scene (`app/App.tsx:263-283`).
3. **Drag-and-drop of a file replaces the drawing without the prompt** used by the menu; only a toast with an undo hint is shown (`ed/components/App.tsx:11042-11077,11134-11141,5009-5017`).
4. **An older client may remove newer element types from a room.** Room save restores the stored elements first (`app/data/firebase.ts:221-223`), restore drops unknown types (`ed/data/restore/element.ts:541-545`), and the result replaces the document (`app/data/firebase.ts:232-237`) (inference, not run).
5. **Export to Excalidraw+ writes to locations the repository's rules do not allow**: `/migrations/scenes/...` and `/migrations/files/scenes/...` (`app/components/ExportToExcalidrawPlus.tsx:52,74`) against `firebase-project/storage.rules:4-9`. The deployed rules are unknown.
6. **Deleted elements get into saved `.excalidraw` files.** Actions receive elements including deleted (`ed/actions/manager.tsx:139-147,171-176`), the save step passes them on unchanged (`ed/actions/actionExport.tsx:254-259`) and the writer serializes what it gets (`ed/data/json.ts:53-57`). Browser storage, share links and new rooms filter them out. No filter was found on this path by reading; a saved file was not inspected (inference).

## Failure handling

| what fails | what happens | class |
|---|---|---|
| Room save | dialog once per message, a persistent indicator, console (`app/collab/Collab.tsx:382-405`); no immediate retry, next attempt with the next change | named error |
| Loading the stored room on join | "log the error and move on. other peers will sync us the scene." (`app/collab/Collab.tsx:998-1003`); alone in the room, the user sees an empty canvas and no message (inference) | **logs and continues** |
| Resync after reconnect | console only (`app/collab/Collab.tsx:1034-1038`) | logs and continues |
| Image upload for a share link | per-file error is collected without a log (`app/data/firebase.ts:159-171`); the caller ignores it and reports success (`app/data/index.ts:302-307`) | **swallowed silently** |
| Image upload for Excalidraw+ | result ignored (`app/components/ExportToExcalidrawPlus.tsx:73-76`) | **swallowed silently** |
| Image upload in a room | an oversized image or a failed start of the upload shows a message (`app/collab/Portal.tsx:286-300`); a single failed file is only recorded, without a log or message (`app/data/firebase.ts:166-169`, `app/collab/Collab.tsx:191-221`, `app/data/FileManager.ts:124-125`). Comment "if errored during save, won't retry" (`app/data/FileManager.ts:107`) does not match the check, which looks only at saved and saving files (`:80-86`) | named error for the whole batch, **swallowed silently** for one file; retry behaviour unclear |
| Unreadable collab message | alert, message dropped (`app/collab/Collab.tsx:517-523,548-550`); newer format: one toast asking to reload `:542-547` | named error |
| Local save | console; a warning banner only when storage is full (`app/data/LocalData.ts:102-108`, `app/App.tsx:1093-1097`) | named error for a full storage, otherwise **logs and continues** |
| Reading damaged local data | console, continues with an empty drawing (`app/data/localStorage.ts:41-72`) | **logs and continues** |
| Save to active file | error shown (`ed/actions/actionExport.tsx:330-349`) | named error |
| Save as / save to disk | console only, no message (`ed/actions/actionExport.tsx:388-400`) | **logs and continues** |
| Host's `onExport` step during a save | never cancels the save (`ed/actions/actionExport.tsx:238-252`), so a file may lack images (inference) | logs and continues |
| Opening an invalid file | drawing kept, error shown (`ed/actions/actionExport.tsx:423-487`) | named error |
| Library save | error shown (`ed/data/library.ts:964-977`), page close blocked while saving `:982-986` | named error |
| Applying undo/redo | logs and returns the previous elements in production, throws in development (`history/delta.ts:1006-1018,1120-1130`) | logs and continues |

## Atomicity

| operation | steps | together? |
|---|---|---|
| Room save | read, merge, write one document | yes: one Firestore transaction (`app/data/firebase.ts:209-241`) |
| Room save vs. room images | document / image files | no, separate stores (inference); peers fetch images after a "saved" status (`app/collab/Portal.tsx:302-321`) |
| Create share link | 1. scene `app/data/index.ts:290-294`, 2. images `:302-305` | no: images may be missing; if step 2 throws, the scene stays on the server although the user sees a failure (inference) |
| Export to Excalidraw+ | 1. scene, 2. images (`app/components/ExportToExcalidrawPlus.tsx:52-77`) | no: an oversized image is found only after the scene was uploaded |
| Local save | elements, then settings, then images in IndexedDB (`app/data/LocalData.ts:90-97,132-138`) | no |
| Start or stop a room | the save is started and not awaited (`app/collab/Collab.tsx:713`, `:417-421`) | no: the session changes state without knowing the result |
| Library save | read, merge, write (`ed/data/library.ts:607-675`) | queued within one tab; no protection across tabs found in this file |
| Undo step | one delta for elements and settings (`history/delta.ts:979`) | in memory, with the fallback listed above |

## Scheduled and asynchronous work

| work | trigger | handler |
|---|---|---|
| Room save, at most every 20 s, after a change | `app/collab/Collab.tsx:1338-1341` | `:1357-1369` (only once the room is initialized) |
| Full scene resend, at most every 20 s | `:1322` | `:1343-1355` |
| Resync after reconnect, at once and after one save interval plus a margin | `:675-687` | `:1015-1039` |
| Fallback load if no participant answers | `:718-721` and on connection error `:670` | `:651-658` |
| Local save, debounced; flushed when the tab is hidden or closed | `app/App.tsx:735,664-678,698-716` | `app/data/LocalData.ts:125-141` |
| Cleaning unused local images | page load, `app/App.tsx:550-554` | `app/data/LocalData.ts:53-71` |
| Marking a participant idle | `app/collab/Collab.tsx:1149-1204`, thresholds `common/constants.ts:523-525` | same place |

- No handler without a trigger was found among these.
- No code that expires or deletes rooms, share links or uploaded images was found (scope: `app/data/`, `app/collab/`, `firebase-project/`). Closing a room leaves its stored copy. Whether the server side deletes anything is unknown.
- Deleted room content disappears from storage only at the first save after 24 h (inference from `app/data/syncable.ts:13-23`); in an abandoned room it stays.

## Unknowns

1. Which Firebase rules are actually deployed, and whether they allow `/migrations/...`.
2. Limits, retention and validation on the share-link, relay, AI and library backends.
3. Whether open `write` in `firestore.rules` is a conscious decision: the comment explains only why listing is closed, although anyone with a room id can delete the document.
4. Whether the lock is meant to protect content (also from other participants) or only to prevent accidental selection.
5. Whether replacing a drawing by drag-and-drop without a prompt is intended (the undo toast suggests so).
6. Whether an embedded page is checked again after a remote participant changes its link.
7. Whether an image that failed to upload in a room is retried: the comment and the code disagree.
8. No scenario in this file was executed; all behaviour comes from reading.

## Commands run

- `ls`, `wc -l`, `cat -n`, `sed -n`, `awk 'NR>=a&&NR<=b'` for reading the cited ranges
- `grep -rnE "throw |window.confirm|openConfirmModal|window.alert"` in `excalidraw-app`, `packages`
- `grep -rnE "\.locked\b|includeLockedElements"`, `grep -rnE "viewMode: |viewModeEnabled"`
- `grep -rnE "MAX_ALLOWED_FILE_BYTES|maxFileSizeBytes|LIBRARY_DISABLED_TYPES"`
- `grep -nE "predicate|errorMessage|return false"` in `packages/excalidraw/actions`

No build, test or install was run, and no source file was changed.
