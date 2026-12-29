# Evidence: language in the code

Scope: `excalidraw-app/`, `firebase-project/`, `packages/excalidraw/`, `packages/element/src/`, `packages/common/src/`, `packages/history/src/`; `packages/utils/` was listed only (`index.ts`, `shape.ts`). HEAD e1c5e2191. All paths are repository-relative.

Layers covered: persistence (Firebase rules and paths, localStorage, IndexedDB, file formats), domain types, operations (actions, classes), entry points (URL hash and query, socket messages, postMessage, HTTP endpoints), UI (components, `en.json`).

- **Read in full:** `packages/element/src/types.ts`, `packages/excalidraw/locales/en.json`, `excalidraw-app/app_constants.ts`, `excalidraw-app/data/index.ts`, `excalidraw-app/data/firebase.ts`, `firebase-project/*`, `packages/excalidraw/data/types.ts`, `packages/excalidraw/actions/types.ts`.
- **Sampled (searched, then read around hits):** `packages/excalidraw/types.ts`, `packages/excalidraw/components/App.tsx`, `excalidraw-app/App.tsx`, `excalidraw-app/collab/*`, `packages/excalidraw/data/library.ts`, `packages/history/src/delta.ts`, `packages/element/src/binding.ts`, `packages/element/src/frame.ts`, renderer, fonts, wysiwyg, viewport, Stats.

Independence: `0-documents.md`, READMEs, changelogs, `dev-docs/` and the rest of `context/` were not opened. The repository's `CLAUDE.md` (package layout and commands) was in the session context; nothing here rests on it.

Labels: **[E]** evidence (the cited line shows it), **[I]** inference, **[U]** unknown, `comment` = rests on a code comment only. Quoted text is the source's wording. User-facing labels are English (`en.json`) unless marked "hard-coded".

## Concepts and their names across layers

"–" means not found in the files covered for that layer.

### A. The drawing and its parts

| concept | persistence | domain type | operations | entry points | UI | user-facing label (English) |
| --- | --- | --- | --- | --- | --- | --- |
| The drawing as a whole | Firestore collection `scenes` (excalidraw-app/data/firebase.ts:207); localStorage `excalidraw` + `excalidraw-state` (excalidraw-app/app_constants.ts:51, excalidraw-app/app_constants.ts:52); file type `excalidraw` (packages/common/src/constants.ts:496) | `Scene` (packages/element/src/Scene.ts:112), `SceneData` (packages/excalidraw/types.ts:1220), `FirebaseStoredScene` (excalidraw-app/data/firebase.ts:86), `ExportedDataState` (packages/excalidraw/data/types.ts:14), `ImportedDataState` (packages/excalidraw/data/types.ts:35) | `loadScene` (packages/excalidraw/actions/types.ts:91), `clearCanvas` (packages/excalidraw/actions/types.ts:95), `initializeScene` (excalidraw-app/App.tsx:218) | `SCENE_INIT`, `SCENE_UPDATE` (excalidraw-app/app_constants.ts:32, excalidraw-app/app_constants.ts:33) | canvases (packages/excalidraw/components/canvases/InteractiveCanvas.tsx:232) | "scene", "drawing", "canvas", "content" (see "One concept, many names") |
| Element | JSON array inside the scene | `ExcalidrawElement` (packages/element/src/types.ts:265) | `mutateElement` (packages/element/src/mutateElement.ts:40), `duplicateElements` (packages/element/src/duplicate.ts:133), `restoreElement` (packages/excalidraw/data/restore/element.ts:318) | `ELEMENTS_REQUEST` (excalidraw-app/app_constants.ts:38) | Stats panel (packages/excalidraw/components/Stats/index.tsx:230) | "element", "shape", "object" |
| Name of the drawing | localStorage only: `name: { browser: true, export: false, server: false }` (packages/excalidraw/appState.ts:306) | `AppState.name` (packages/excalidraw/types.ts:407) | `changeProjectName` (packages/excalidraw/actions/types.ts:84), `getName` (packages/excalidraw/components/App.tsx:6097) | customMetadata `name` sent to Excalidraw+ (excalidraw-app/components/ExportToExcalidrawPlus.tsx:54) | `ProjectName` (used by packages/excalidraw/actions/actionExport.tsx:45) | "File name" (packages/excalidraw/locales/en.json:100), "Untitled" (packages/excalidraw/locales/en.json:111) |
| Group | `groupIds` on each element | `GroupId = string` (packages/element/src/types.ts:42) | `group`, `ungroup` (packages/excalidraw/actions/types.ts:107), `addToGroup` (packages/element/src/groups.ts:169) | link type `"element" \| "group"` (packages/element/src/types.ts:786) | – | "Group selection" (packages/excalidraw/locales/en.json:115) |
| Frame | `type: "frame"`, members carry `frameId` (packages/element/src/types.ts:90) | `ExcalidrawFrameElement` (packages/element/src/types.ts:220), `ExcalidrawFrameLikeElement` (packages/element/src/types.ts:230) | `wrapSelectionInFrame`, `selectAllElementsInFrame`, `removeAllElementsFromFrame` (packages/excalidraw/actions/types.ts:146, packages/excalidraw/actions/types.ts:134, packages/excalidraw/actions/types.ts:135), `addElementsToFrame` (packages/element/src/frame.ts:580) | – | – | "Frame tool" (packages/excalidraw/locales/en.json:355), default name "Frame" hard-coded (packages/element/src/frame.ts:1105) |
| Sticky note | `type: "stickynote"`, `baseHeight` (packages/element/src/types.ts:115, packages/element/src/types.ts:120) | `ExcalidrawStickyNoteElement` (packages/element/src/types.ts:113) | `getStickyNoteLayout` (packages/element/src/stickyNote.ts:677), `restoreStickyNotes` (packages/excalidraw/data/restore/relations.ts:170) | tool `stickynote` (packages/element/src/types.ts:592) | – | "Sticky note" (packages/excalidraw/locales/en.json:357), hint says "note" (packages/excalidraw/locales/en.json:402) |
| Text and its label role | `containerId` on text, `{type:"text"}` in `boundElements` (packages/element/src/types.ts:312, packages/element/src/types.ts:53) | `ExcalidrawTextElementWithContainer` (packages/element/src/types.ts:354), `ExcalidrawTextContainer` (packages/element/src/types.ts:347) | `bindText`, `unbindText`, `wrapTextInContainer` (packages/excalidraw/actions/types.ts:130, packages/excalidraw/actions/types.ts:128, packages/excalidraw/actions/types.ts:138) | – | – | "Bind text to the container" (packages/excalidraw/locales/en.json:153), "Edit text / add label" (packages/excalidraw/locales/en.json:488) |
| Arrow binding | `startBinding`, `endBinding` on the arrow (packages/element/src/types.ts:415, packages/element/src/types.ts:416); `boundElements` on the target (packages/element/src/types.ts:92) | `FixedPointBinding` (packages/element/src/types.ts:362), `BindMode` (packages/element/src/types.ts:360), `ExcalidrawBindableElement` (packages/element/src/types.ts:335) | `bindBindingElement`, `unbindBindingElement` (packages/element/src/binding.ts:1272, packages/element/src/binding.ts:1414), `repairBinding` (packages/excalidraw/data/restore/arrowBinding.ts:22) | – | – | "Arrow binding" (packages/excalidraw/locales/en.json:210) |
| Flowchart | none: nodes are ordinary elements | `ExcalidrawFlowchartNodeElement` (packages/element/src/types.ts:243), `LinkDirection` (packages/element/src/flowchart.ts:38) | `FlowChartCreator`, `FlowChartNavigator` (packages/element/src/flowchart.ts:616, packages/element/src/flowchart.ts:484) | – | – | "Create a flowchart from a generic element" (packages/excalidraw/locales/en.json:479) |
| Image and its file | `fileId`, `status` on the element (packages/element/src/types.ts:206, packages/element/src/types.ts:208); IndexedDB `files-db` / `files-store` (excalidraw-app/data/LocalData.ts:49); Storage `/files/shareLinks`, `/files/rooms` (excalidraw-app/app_constants.ts:44, excalidraw-app/app_constants.ts:45) | `ExcalidrawImageElement` (packages/element/src/types.ts:203), `BinaryFileData` (packages/element/src/types.ts:547), `FileId` (packages/element/src/types.ts:481) | `FileManager` (excalidraw-app/data/FileManager.ts:22), `addFiles` (packages/excalidraw/types.ts:1551) | – | – | "Insert image" (packages/excalidraw/locales/en.json:342) |
| Web embed | `type: "embeddable"`, URL in `link` | `ExcalidrawEmbeddableElement` (packages/element/src/types.ts:158), `ExcalidrawIframeLikeElement` (packages/element/src/types.ts:181) | `getEmbedLink`, `embeddableURLValidator` (packages/element/src/embeddable.ts:245, packages/element/src/embeddable.ts:602) | host prop `validateEmbeddable` (packages/excalidraw/types.ts:1132) | – | "Web Embed" (packages/excalidraw/locales/en.json:358) |
| Link on an element | `link` (packages/element/src/types.ts:100) | `string \| null` | action `hyperlink` (packages/excalidraw/actions/types.ts:129) | – | `Hyperlink` (packages/excalidraw/components/hyperlink/Hyperlink.tsx:323) | "Link" (packages/excalidraw/locales/en.json:159) |
| Link to an element | same `link` field, URL with `?element=` | – ; recognised by `isElementLink` (packages/element/src/elementLink.ts:81) | `copyElementLink`, `linkToElement` (packages/excalidraw/actions/types.ts:143, packages/excalidraw/actions/types.ts:144) | query key `element` (packages/common/src/constants.ts:728) | `ElementLinkDialog` (packages/excalidraw/components/ElementLinkDialog.tsx:117) | "Link to object" (packages/excalidraw/locales/en.json:218) |
| Lock | `locked` (packages/element/src/types.ts:101); `lockedMultiSelections` kept in all three stores (packages/excalidraw/appState.ts:351) | boolean | `toggleElementLock`, `unlockAllElements` (packages/excalidraw/actions/types.ts:132, packages/excalidraw/actions/types.ts:131) | – | `UnlockPopup` (packages/excalidraw/components/UnlockPopup.tsx) | "Lock", "Unlock all" (packages/excalidraw/locales/en.json:175, packages/excalidraw/locales/en.json:178) |
| Arrowhead cardinality | `startArrowhead`, `endArrowhead` | `CardinalityArrowhead` (packages/element/src/types.ts:384), `ArrowheadLegacy` (packages/element/src/types.ts:392) | `normalizeArrowhead` (packages/element/src/arrowheads.ts:3), `changeArrowhead` (packages/excalidraw/actions/types.ts:76) | – | – | "Cardinality (one)" (packages/excalidraw/locales/en.json:65) |
| Pie slice | `arc: EllipseArc \| null` (packages/element/src/types.ts:150) | `ExcalidrawEllipseArcElement` (packages/element/src/types.ts:154) | `convertToPieSlice` (packages/excalidraw/actions/types.ts:150) | – | – | "Convert to pie slice" (packages/excalidraw/locales/en.json:173), "Sweep" (packages/excalidraw/locales/en.json:606) |

### B. Collaboration and sharing

| concept | persistence | domain type | operations | entry points | UI | user-facing label (English) |
| --- | --- | --- | --- | --- | --- | --- |
| Room / live session | Firestore document `scenes/<roomId>` (excalidraw-app/data/firebase.ts:207); Storage rule `rooms/{room}` (firebase-project/storage.rules:4) | no `Room` type found; `Portal.roomId`, `Portal.roomKey` (excalidraw-app/collab/Portal.tsx:42, excalidraw-app/collab/Portal.tsx:43) | `startCollaboration`, `stopCollaboration` (excalidraw-app/collab/Collab.tsx:605, excalidraw-app/collab/Collab.tsx:408), `saveCollabRoomToFirebase` (excalidraw-app/collab/Collab.tsx:365) | `#room=<id>,<key>` (excalidraw-app/data/index.ts:145); socket `join-room` (excalidraw-app/app_constants.ts:16), `init-room`, `new-user`, `room-user-change` (excalidraw-app/collab/Portal.tsx:84, excalidraw-app/collab/Portal.tsx:116, excalidraw-app/collab/Portal.tsx:149), `first-in-room` (excalidraw-app/collab/Collab.tsx:930) | `ShareDialog`, `ActiveRoomDialog` (excalidraw-app/share/ShareDialog.tsx:255, excalidraw-app/share/ShareDialog.tsx:57) | "Live collaboration..." (packages/excalidraw/locales/en.json:109), "Start session" (packages/excalidraw/locales/en.json:449) |
| Collaborator | none for the roster; own name in `excalidraw-collab` as `{ username }` (excalidraw-app/data/localStorage.ts:14) | `Collaborator` (packages/excalidraw/types.ts:140), `SocketId` (packages/excalidraw/types.ts:138) | `setCollaborators`, `updateCollaborator` (excalidraw-app/collab/Collab.tsx:1206, excalidraw-app/collab/Collab.tsx:1239), `goToCollaborator` (packages/excalidraw/actions/types.ts:109) | `MOUSE_LOCATION`, `IDLE_STATUS` (excalidraw-app/app_constants.ts:34, excalidraw-app/app_constants.ts:35) | `UserList` (packages/excalidraw/components/UserList.tsx) | "Collaborators" (packages/excalidraw/locales/en.json:117), "No users found" (packages/excalidraw/locales/en.json:810) |
| Following | none | `UserToFollow` (packages/excalidraw/types.ts:195), `OnUserFollowedPayload` (packages/excalidraw/types.ts:585) | `setUserToFollow` (excalidraw-app/collab/Collab.tsx:1371) | `user-follow`, `user-follow-room-change`, `USER_VISIBLE_SCENE_BOUNDS` (excalidraw-app/app_constants.ts:26, excalidraw-app/app_constants.ts:27, excalidraw-app/app_constants.ts:36) | – | "Click on user to follow" (packages/excalidraw/locales/en.json:812) |
| Shareable link | HTTP backend (`exportToBackend`, excalidraw-app/data/index.ts:262); Storage rule `shareLinks/{shareLink}` (firebase-project/storage.rules:7) | no `ShareLink` type found; `ExportToBackendResult` (excalidraw-app/data/index.ts:258) | `exportToBackend`, `importFromBackend` (excalidraw-app/data/index.ts:262, excalidraw-app/data/index.ts:216) | `#json=<id>,<key>` (excalidraw-app/data/index.ts:299, excalidraw-app/App.tsx:230) | `ShareableLinkDialog` (packages/excalidraw/components/ShareableLinkDialog.tsx:21) | "Shareable link", "Export as a read-only link." (packages/excalidraw/locales/en.json:467, packages/excalidraw/locales/en.json:468) |
| Encryption key | in the URL hash only: "in order to never send it to the server" (`comment`, excalidraw-app/data/index.ts:298) | `EncryptedData` (excalidraw-app/data/index.ts:47) | `encryptData`, `generateEncryptionKey` (packages/excalidraw/data/encryption.ts:50, packages/excalidraw/data/encryption.ts:12) | second part of `#room=` and `#json=` | `EncryptedIcon` (excalidraw-app/components/EncryptedIcon.tsx:14) | "end-to-end encrypted" (packages/excalidraw/locales/en.json:601) |
| Reconciliation | `version`, `versionNonce`, `index` (packages/element/src/types.ts:76, packages/element/src/types.ts:80, packages/element/src/types.ts:85) | `RemoteExcalidrawElement`, `ReconciledExcalidrawElement` (packages/excalidraw/data/reconcile.ts:20, packages/excalidraw/data/reconcile.ts:17), `SyncableExcalidrawElement` (excalidraw-app/data/syncable.ts:10) | `reconcileElements` (packages/excalidraw/data/reconcile.ts:75) | `SCENE_UPDATE` with `patches` (excalidraw-app/data/index.ts:67) | – | none found |

### C. Library, AI, Excalidraw+, local work

| concept | persistence | domain type | operations | entry points | UI | user-facing label (English) |
| --- | --- | --- | --- | --- | --- | --- |
| Library | IndexedDB `excalidraw-library` (excalidraw-app/app_constants.ts:59), key `libraryData` (excalidraw-app/data/LocalData.ts:240); file type `excalidrawlib` (packages/common/src/constants.ts:498) | `Library` (packages/excalidraw/data/library.ts:197), `LibraryItems` (packages/excalidraw/types.ts:564) | `updateLibrary`, `setLibrary`, `resetLibrary` (packages/excalidraw/data/library.ts:287, packages/excalidraw/data/library.ts:351, packages/excalidraw/data/library.ts:261), `mergeLibraryItems` (packages/excalidraw/data/library.ts:145) | `#addLibrary=`, legacy `?addLibrary=` (packages/common/src/constants.ts:532, packages/common/src/constants.ts:528) | `LibraryMenu` (packages/excalidraw/components/LibraryMenu.tsx:262) | "Library" (packages/excalidraw/locales/en.json:350) |
| Library item | inside `libraryItems` | `LibraryItem` (packages/excalidraw/types.ts:555), legacy `LibraryItem_v1` (packages/excalidraw/types.ts:550) | `addToLibrary` (packages/excalidraw/actions/types.ts:110) | clipboard ids `ExcalidrawLibraryIds` (packages/excalidraw/data/types.ts:64) | `LibraryUnit` (packages/excalidraw/components/LibraryUnit.tsx:16) | "item" (packages/excalidraw/locales/en.json:223), once "shape(s)" (packages/excalidraw/locales/en.json:300) |
| Library publication | draft form in localStorage `publish-library-data` (packages/common/src/constants.ts:706) | `PublishLibraryDataParams` (packages/excalidraw/components/PublishLibrary.tsx:31) | – | POST `<LIBRARY_BACKEND>/submit` (packages/excalidraw/components/PublishLibrary.tsx:318) | `PublishLibrary` | "Publish library" (packages/excalidraw/locales/en.json:511), "Library submitted" (packages/excalidraw/locales/en.json:539) |
| Text to diagram | IndexedDB `excalidraw-ttd-chats` (excalidraw-app/app_constants.ts:60) | `SavedChat`, `TChat.ChatMessage` (packages/excalidraw/components/TTDDialog/types.ts:54, packages/excalidraw/components/TTDDialog/types.ts:27), `RateLimits` (packages/excalidraw/components/TTDDialog/types.ts:21) | `TTDIndexedDBAdapter` (excalidraw-app/data/TTDStorage.ts:11) | `/v1/ai/text-to-diagram/chat-streaming` (excalidraw-app/components/AI.tsx:200) | `TTDDialog` (excalidraw-app/components/AI.tsx:193) | "Text to diagram" (packages/excalidraw/locales/en.json:185), "Chat" (packages/excalidraw/locales/en.json:754) |
| Wireframe to code | `customData.generationData` on the result element (packages/element/src/types.ts:178) | `ExcalidrawMagicFrameElement` (packages/element/src/types.ts:225), `ExcalidrawIframeElement` (packages/element/src/types.ts:174), `MagicGenerationData` (packages/element/src/types.ts:163), `GenerateDiagramToCode` (packages/excalidraw/types.ts:1641) | `onMagicFrameGenerate` (packages/excalidraw/components/App.tsx:2972) | `/v1/ai/diagram-to-code/generate-streaming` (excalidraw-app/components/AI.tsx:106) | `DiagramToCodePlugin` (excalidraw-app/components/AI.tsx:74) | "Wireframe to code" (packages/excalidraw/locales/en.json:356), default name "AI Frame" hard-coded (packages/element/src/frame.ts:1106) |
| Excalidraw+ hand-over | Storage `/migrations/scenes/<id>`, `/migrations/files/scenes/<id>` (excalidraw-app/components/ExportToExcalidrawPlus.tsx:52, excalidraw-app/components/ExportToExcalidrawPlus.tsx:74); cookie `excplus-auth` (excalidraw-app/app_constants.ts:67) | `MESSAGE_REQUEST_SCENE`, `MESSAGE_SCENE_DATA` (excalidraw-app/ExcalidrawPlusIframeExport.tsx:21, excalidraw-app/ExcalidrawPlusIframeExport.tsx:32) | `exportToExcalidrawPlus` (excalidraw-app/components/ExportToExcalidrawPlus.tsx:31) | route `/excalidraw-plus-export` (excalidraw-app/app_routes.ts:10); `<PLUS_APP>/import?excalidraw=<id>,<key>` (excalidraw-app/components/ExportToExcalidrawPlus.tsx:82) | `ExportToExcalidrawPlus` | "Save the scene to your Excalidraw+ workspace." (packages/excalidraw/locales/en.json:470) |
| Local save | `excalidraw`, `excalidraw-state`; `version-dataState`, `version-files` (excalidraw-app/app_constants.ts:56, excalidraw-app/app_constants.ts:57) | `LocalData` (excalidraw-app/data/LocalData.ts:124) | `save`, `pauseSave`, `resumeSave` (excalidraw-app/data/LocalData.ts:144, excalidraw-app/data/LocalData.ts:162, excalidraw-app/data/LocalData.ts:166) | – | – | "Your drawings are saved in your browser's storage." (packages/excalidraw/locales/en.json:662) |
| Undo / redo | memory only | `History` (packages/history/src/history.ts:91), `Store` (packages/history/src/store.ts:36), `StoreDelta` (packages/history/src/store.ts:455), `DurableIncrement`, `EphemeralIncrement` (packages/history/src/store.ts:434, packages/history/src/store.ts:446) | `undo`, `redo` (packages/excalidraw/actions/types.ts:81, packages/excalidraw/actions/types.ts:82); `CaptureUpdateAction` (packages/history/src/captureUpdate.ts:5) | host callback `onIncrement` (packages/excalidraw/types.ts:952) | – | "Undo", "Redo" (packages/excalidraw/locales/en.json:263, packages/excalidraw/locales/en.json:264) |
| Chart from pasted data | none | `Spreadsheet` (packages/excalidraw/charts/charts.types.ts:5), `ChartType` (packages/element/src/types.ts:40) | `tryParseSpreadsheet` (packages/excalidraw/charts/charts.parse.ts:163) | dialog `charts` (packages/excalidraw/types.ts:430) | `PasteChartDialog` (packages/excalidraw/components/PasteChartDialog.tsx:211) | "Paste charts" (packages/excalidraw/locales/en.json:10) |
| Image export | drawing data embedded in PNG (`encodePngMetadata`, packages/excalidraw/data/image.ts:58) | `exportEmbedScene` (packages/excalidraw/types.ts:391) | `exportScene` (packages/excalidraw/scene/export.ts:1575) | – | `ImageExportDialog` (packages/excalidraw/components/ImageExportDialog.tsx:530) | "Include drawing data" (packages/excalidraw/locales/en.json:580) |

### D. Entry points not tied to one row above

- `?id=<id>` counts as an external scene (excalidraw-app/App.tsx:228, excalidraw-app/App.tsx:252); no load that uses the value was found in `initializeScene`.
- `#url=<url>` loads a scene file from any address (excalidraw-app/App.tsx:232).
- `?collaborators=<N>` shows simulated collaborators, development only (`comment`, excalidraw-app/debugCollaborators.ts:12).
- Socket events also include `server-broadcast`, `server-volatile-broadcast` and `client-broadcast` (excalidraw-app/app_constants.ts:18, excalidraw-app/app_constants.ts:17, excalidraw-app/app_constants.ts:19), each with a `-v2` variant (excalidraw-app/app_constants.ts:22), and the message types `INVALID_RESPONSE` and `JOIN_ANSWERED` (excalidraw-app/app_constants.ts:31, excalidraw-app/app_constants.ts:40).
- `postMessage` with Excalidraw+: `REQUEST_SCENE` in, `READY`, `SCENE_DATA`, `ERROR` out (excalidraw-app/ExcalidrawPlusIframeExport.tsx:22, excalidraw-app/ExcalidrawPlusIframeExport.tsx:30, excalidraw-app/ExcalidrawPlusIframeExport.tsx:33, excalidraw-app/ExcalidrawPlusIframeExport.tsx:31).
- Further browser-storage keys: `excalidraw-theme`, `excalidraw-debug` (excalidraw-app/app_constants.ts:54, excalidraw-app/app_constants.ts:55), `mermaid-to-excalidraw`, `excalidraw-oai-api-key` (packages/common/src/constants.ts:705, packages/common/src/constants.ts:703).

Product self-description in page metadata **[E]**: "Free, collaborative whiteboard • Hand-drawn look & feel | Excalidraw" (excalidraw-app/index.html:17). In the searched source and `en.json`, "whiteboard" appears only there and in test text.

## Definitions the source gives (quoted)

All are `comment`.

- **Element:** "The list of all ExcalidrawElements should be shareable between peers and contain no state local to the peer." (packages/element/src/types.ts:262)
- **version:** "Integer that is sequentially incremented on each change. Used to reconcile elements during collaboration or when saving to server." (packages/element/src/types.ts:74)
- **groupIds:** "List of groups the element belongs to. Ordered from deepest to shallowest." (packages/element/src/types.ts:87)
- **created:** "Client wall-clock creation time in epoch milliseconds; null if unknown." (packages/element/src/types.ts:95)
- **baseHeight:** "the note grows above it to fit its label and never shrinks below it" (packages/element/src/types.ts:117)
- **EllipseArc:** "The part of an ellipse that is drawn: the wedge between its centre and the arc." (packages/element/src/types.ts:128)
- **BindMode:** "Determines whether the arrow remains outside the shape or is allowed to go all the way inside the shape up to the exact fixed point." (packages/element/src/types.ts:372)
- **Collaborator.id:** "Stable user id. A user may have multiple collaborators, one per client." (packages/excalidraw/types.ts:153)
- **JOIN_ANSWERED:** "The user with `socketId` joined and is sent the scene by the sender, or is the sender and has the scene already: nobody else sends it." (excalidraw-app/data/index.ts:125)
- **Storage in a room:** "Storage is the source of truth for the scene: collaborators only relay changes as they make them" (excalidraw-app/collab/Collab.tsx:1011)
- **Syncable:** "Which elements are synced to collaborators and storage." (excalidraw-app/data/syncable.ts:1)
- **lockedMultiSelections:** "when locking multiple units of elements together, we assign a temporary groupId to them so we can unlock them together" (packages/excalidraw/types.ts:479)

## One concept, many names

Ranked by how much the names diverge. The variants are **[E]**; that they name one concept is **[I]** unless a line connects them.

1. **The drawing: scene / drawing / canvas / content / data state / project / file.**
   - Counted by word in the values of `en.json`: "canvas" 24, "scene" 16, "drawing" 16, "content" 12 strings (whole-word count, so "drawing" also includes the verb, as in "Start drawing!").
   - One dialog mixes them (markup removed): "Loading external **drawing** will replace your existing **content**" (packages/excalidraw/locales/en.json:714).
   - "Stopping the session will overwrite your previous, locally stored **drawing**" (packages/excalidraw/locales/en.json:297), against "continue working with the **scene**, locally" (packages/excalidraw/locales/en.json:453).
   - Action `clearCanvas` marks all elements deleted (packages/excalidraw/actions/actionCanvas.tsx:99); its menu label is "Reset the canvas" (packages/excalidraw/locales/en.json:243); the imperative API says `resetScene` (packages/excalidraw/types.ts:1496).
   - Code adds `DataState` (packages/excalidraw/data/types.ts:14) and `changeProjectName`, labelled "File name" (packages/excalidraw/actions/actionExport.tsx:45, packages/excalidraw/actions/actionExport.tsx:46).
   - The Firestore rule comment says "drawing" (`comment`, firebase-project/firestore.rules:6) while the collection is `scenes` (excalidraw-app/data/firebase.ts:207).
2. **Element / shape / object / item.**
   - The Stats row "Shapes" prints `elements.length` (packages/excalidraw/components/Stats/index.tsx:230, packages/excalidraw/components/Stats/index.tsx:231).
   - Actions `copyElementLink` and `linkToElement` read "Copy link to object" and "Link to object" (packages/excalidraw/locales/en.json:198, packages/excalidraw/locales/en.json:199). The dialog then says "Click on a shape on canvas" (packages/excalidraw/locales/en.json:219), and the tooltip "Go to target element" (packages/excalidraw/locales/en.json:163).
   - "This will add {{numShapes}} shape(s) to your library" (packages/excalidraw/locales/en.json:300) is filled with the number of library items (packages/excalidraw/data/library.ts:325).
3. **Wireframe to code / magic frame / AI frame / diagram to code / d2c.**
   - Type `magicframe` (packages/element/src/types.ts:226), label "Wireframe to code" (packages/excalidraw/locales/en.json:382), default name "AI Frame" (packages/element/src/frame.ts:1106), plugin and endpoint "diagram-to-code" (excalidraw-app/components/AI.tsx:106), analytics `d2c` (packages/excalidraw/components/App.tsx:3021).
   - A sixth variant, "Convert to code", is in copy (packages/excalidraw/locales/en.json:24).
4. **Room / session / live collaboration / collab / portal / share.**
   - Identifiers, URL and events say *room*. Visible copy says *session* (7 strings); "room" is in 2 strings.
   - One of those, "Create new room" (packages/excalidraw/locales/en.json:267), has no reference in the searched source. The other mixes both words: "Stopping the session will disconnect you from the room" (packages/excalidraw/locales/en.json:453).
   - `Portal` holds the socket, room id and key (excalidraw-app/collab/Portal.tsx:38).
   - The button titled "Live collaboration..." shows the text "Share" (packages/excalidraw/components/live-collaboration/LiveCollaborationTrigger.tsx:43, packages/excalidraw/components/live-collaboration/LiveCollaborationTrigger.tsx:45).
   - Analytics files room creation under `share` (excalidraw-app/share/ShareDialog.tsx:191).
5. **Shareable link / share link / json / backend export / external scene.**
   - UI "Export to Link" (packages/excalidraw/locales/en.json:469); URL `#json=`; code `exportToBackend`; storage `shareLinks`; confirm dialog `shareableLinkConfirmDialog` (excalidraw-app/App.tsx:205); flag `isExternalScene` (excalidraw-app/App.tsx:252).
   - The copy handler in `ShareableLinkDialog` is called `copyRoomLink` (packages/excalidraw/components/ShareableLinkDialog.tsx:29).
6. **Collaborator / user / peer / client / member / socket.**
   - Types say `Collaborator`; the list says "users" (packages/excalidraw/locales/en.json:810); `UserIdleState` (packages/common/src/constants.ts:733), `UserToFollow`.
   - Joining logic uses "member" and "joiner" (excalidraw-app/collab/joinAnswers.ts:53, excalidraw-app/collab/joinAnswers.ts:72); `LegacyPeers` (packages/excalidraw/collabMessageFormat.ts:607); the roster arrives as `clients` (excalidraw-app/collab/Portal.tsx:150).
7. **Label / bound text / text in a container.** Code: `getBoundTextElement` (packages/element/src/boundText.ts:21), `containerId`, `labelPosition` (packages/element/src/types.ts:332). Copy: "Bind text to the container" (packages/excalidraw/locales/en.json:153), "add label" (packages/excalidraw/locales/en.json:488).
8. **Cardinality / crow's foot.** Current values are `cardinality_*`. The `crowfoot_*` values are legacy and mapped on load (packages/element/src/arrowheads.ts:12). Both label sets remain in `en.json` (packages/excalidraw/locales/en.json:62, packages/excalidraw/locales/en.json:65); the crow's-foot labels have no reference in the searched source.
9. **Pie slice / arc / wedge.** Action "Convert to pie slice", field `arc`, comments "wedge" (packages/element/src/types.ts:153), panel label "Sweep".
10. **Web Embed / embeddable / iframe-like.** Label "Web Embed" (packages/excalidraw/locales/en.json:384), type `embeddable`, supertype `ExcalidrawIframeLikeElement` (packages/element/src/types.ts:181).
11. **Draw / freedraw / pressure.** Tool label "Draw" and element label "Freedraw" (packages/excalidraw/locales/en.json:348, packages/excalidraw/locales/en.json:377). Action `changeFreedrawMode` is labelled "Pressure" (packages/excalidraw/actions/actionProperties.tsx:835, packages/excalidraw/actions/actionProperties.tsx:836) and edits a `variability` (packages/element/src/types.ts:468). Legacy type `draw` is handled in the same `case` as `line`, not `freedraw` (packages/excalidraw/data/restore/element.ts:406).
12. **Sloppiness / roughness.** Field `roughness` (packages/element/src/types.ts:66), action `changeSloppiness` (packages/excalidraw/actions/types.ts:73), label "Sloppiness" (packages/excalidraw/locales/en.json:43).
13. **Draw to shape / autoshape.** Tool `autoshape` (packages/element/src/types.ts:595), label "Draw to shape" (packages/excalidraw/locales/en.json:360), code `convertToShape` and `recognizeShape` (packages/element/src/convertToShape.ts:530, packages/element/src/convertToShape.ts:497).
14. **Text to diagram / TTD / chat / Mermaid to Excalidraw.** Dialog `ttd` has the tabs `text-to-diagram` and `mermaid` (packages/excalidraw/types.ts:426).

## One name, many concepts

1. **library**
   - (a) the user's own collection: class `Library` (packages/excalidraw/data/library.ts:197).
   - (b) a named, authored package submitted for review: "Library name", "Library description" (packages/excalidraw/locales/en.json:516, packages/excalidraw/locales/en.json:517).
   - (c) the imported part of the user's collection: heading "Excalidraw Library", shown for items with status `published` (packages/excalidraw/components/LibraryMenuItems.tsx:317, packages/excalidraw/components/LibraryMenuItems.tsx:125), next to "Personal Library" (packages/excalidraw/components/LibraryMenuItems.tsx:271).
2. **published** (`LibraryItem.status`)
   - (a) an item this user submitted: set after a successful submit (packages/excalidraw/components/LibraryMenuHeaderContent.tsx:152), although the user is told it "has been submitted for review" (packages/excalidraw/locales/en.json:540).
   - (b) an item installed from a library URL: `defaultStatus: "published"` (packages/excalidraw/data/library.ts:758).
   - (c) the fallback for any stored item without a status (packages/excalidraw/data/library.ts:557).
   - **[I]** The flag answers "mine or not mine" in the menu and "submitted or not" in the publish dialog (packages/excalidraw/components/PublishLibrary.tsx:390).
3. **frame**
   - (a) the drawing container (packages/element/src/types.ts:220).
   - (b) the iframe holding generated code: parameter `frameElement: ExcalidrawIframeElement` (packages/excalidraw/components/App.tsx:2928).
   - (c) the browser frame: `getFrame()` returns `"top"` or `"iframe"` (packages/common/src/utils.ts:689).
   - (d) an encrypted batch of socket messages: `decryptFrame` (excalidraw-app/collab/Collab.tsx:527).
   - (e) the viewport border: `ViewportStatusFrame` (packages/excalidraw/types.ts:590).
4. **version**
   - (a) element edit counter (packages/element/src/types.ts:76).
   - (b) derived `sceneVersion` (excalidraw-app/data/firebase.ts:87, computed by packages/element/src/sceneElements.ts:19).
   - (c) image file version (packages/element/src/types.ts:570).
   - (d) file-format version `VERSIONS` (packages/common/src/constants.ts:547).
   - (e) `version-dataState`, which stores a timestamp (excalidraw-app/data/tabSync.ts:18).
   - (f) "their version" of a drawing in copy (packages/excalidraw/locales/en.json:453).
5. **lock**
   - (a) element lock (packages/element/src/types.ts:101); (b) tool stays active, `activeTool.locked` (packages/element/src/types.ts:713), "Tool lock" (packages/excalidraw/locales/en.json:206); (c) sidebar kept open, `sidebarLock` (packages/excalidraw/locales/en.json:181); (d) scroll and zoom constraint (packages/excalidraw/types.ts:295); (e) local saving paused, `SavingLockTypes` (excalidraw-app/data/LocalData.ts:122).
6. **link**
   - (a) URL on an element; (b) link to an element or group; (c) room link, `activeRoomLink` (excalidraw-app/collab/Collab.tsx:124); (d) shareable link; (e) flowchart connection, `LinkDirection` (packages/element/src/flowchart.ts:38).
7. **wrap**
   - (a) put into a frame, "Wrap selection in frame" (packages/excalidraw/locales/en.json:200); (b) put text into a container (packages/excalidraw/locales/en.json:154); (c) selection by containment, "Wrap" (packages/excalidraw/locales/en.json:208); (d) text line wrapping (`comment`, packages/element/src/types.ts:315).
8. **bound / binding**
   - `boundElements` holds both attached arrows and the contained text (packages/element/src/types.ts:53). `ExcalidrawBindableElement` is a target for arrows (packages/element/src/types.ts:335), while `isTextBindableContainer` is a target for text (packages/element/src/typeChecks.ts:257).
   - The arrow is the "binding element" (packages/element/src/typeChecks.ts:184).
9. **status**: image upload, AI generation, library item, library loading (packages/excalidraw/data/library.ts:109), file loading (excalidraw-app/data/fileStatusStore.ts:5). See "States and transitions".
10. **selection**: a tool (packages/element/src/types.ts:578), an element type (packages/element/src/types.ts:106) that is part of `ExcalidrawElement` through the generic union (packages/element/src/types.ts:238), and the set of selected elements (packages/element/src/types.ts:731).
11. **share**: starting a live session and creating a read-only link are offered in one dialog, separated by "Or" (excalidraw-app/share/ShareDialog.tsx:199). `ShareDialogType` is `"share" | "collaborationOnly"` (excalidraw-app/share/ShareDialog.tsx:30).
12. **export**: save to a file, render an image, create a link, hand over to Excalidraw+. The menu label for the first is "Save to..." with key `buttons.export` (packages/excalidraw/locales/en.json:246).

## Implicit concepts

"No type found" means no matching `type`, `class`, `interface` or `enum` in the searches listed under Commands.

1. **Room.** Id and key travel as `{ roomId, roomKey }` literals (excalidraw-app/data/index.ts:159, excalidraw-app/collab/Collab.tsx:606, excalidraw-app/collab/Collab.tsx:969). Its stored form is `FirebaseStoredScene`, with no room field, owner or creation time (excalidraw-app/data/firebase.ts:86).
2. **Group.** Only a branded-by-name string id repeated in `groupIds` (packages/element/src/types.ts:42, packages/element/src/types.ts:89). No name, no own lock flag.
3. **Locked selection.** A temporary group id added to `groupIds` plus an entry in app state (packages/excalidraw/actions/actionElementLock.ts:66, packages/excalidraw/actions/actionElementLock.ts:91).
4. **Frame membership.** `frameId` on the member (packages/element/src/types.ts:90); the member list is computed by `getFrameChildren` (packages/element/src/frameChildren.ts:5).
5. **Label.** A text element with `containerId`, and the reverse entry in `boundElements`; the pairing is repaired on load (packages/excalidraw/data/restore/relations.ts:33, packages/excalidraw/data/restore/relations.ts:81).
6. **Flowchart.** No id or type for the whole; membership is derived by `isNodeInFlowchart` (packages/element/src/flowchart.ts:690).
7. **Deleted element (tombstone).** `isDeleted` flag (packages/element/src/types.ts:86), synced for `DELETED_ELEMENT_TIMEOUT`, 1 day (excalidraw-app/data/syncable.ts:17, excalidraw-app/app_constants.ts:8).
8. **Shareable link.** An id and a key in a URL; no type for the stored snapshot (excalidraw-app/data/index.ts:299).
9. **Identity of a user.** A free-text `username` and a per-connection `SocketId`; **[I]** no user id from an account was seen in the app's collaboration code. `Collaborator.id` exists for hosts (packages/excalidraw/types.ts:154), and in `excalidraw-app/` only the simulated collaborators set it (excalidraw-app/debugCollaborators.ts:39).
10. **Excalidraw+ membership.** Presence of a cookie name in `document.cookie` (excalidraw-app/app_constants.ts:70).
11. **Published library.** The submitted package (name, author, description) exists as form fields (packages/excalidraw/components/PublishLibrary.tsx:31); library items keep no reference to it (packages/excalidraw/types.ts:555).
12. **AI allowance.** `rateLimit` and `rateLimitRemaining` numbers (packages/excalidraw/components/TTDDialog/types.ts:21), "{{count}} requests left today" and "free plan" in copy (packages/excalidraw/locales/en.json:747, packages/excalidraw/locales/en.json:780); no `Plan` type found.
13. **Call participation.** `isInCall`, `isSpeaking`, `isMuted` (packages/excalidraw/types.ts:157). No assignment found in `excalidraw-app/`; **[I]** supplied by other hosts.
14. **Comments and presentation.** Sidebar tabs exist, with promotional content only (excalidraw-app/components/AppSidebar.tsx:98, excalidraw-app/components/AppSidebar.tsx:119).

## States and transitions

| state | members | where written |
| --- | --- | --- |
| Image element `status` | `pending`, `saved`, `error` (packages/element/src/types.ts:208) | default `pending` on restore (packages/excalidraw/data/restore/element.ts:398); to `saved` locally (excalidraw-app/App.tsx:745) or in a room (excalidraw-app/collab/Portal.tsx:311); `saved` back to `pending` when stopping a session and when creating a new room (excalidraw-app/collab/Collab.tsx:447, excalidraw-app/collab/Collab.tsx:700); to `error` (excalidraw-app/data/FileManager.ts:289, packages/excalidraw/components/App.tsx:10882) |
| File loading | `loading`, `loaded`, `error` (excalidraw-app/data/fileStatusStore.ts:5) | excalidraw-app/data/FileManager.ts:155; reset turns running loads into `error` (excalidraw-app/data/FileManager.ts:216) |
| AI generation `MagicGenerationData.status` | `pending`, `done`, `error` (packages/element/src/types.ts:163) | packages/excalidraw/components/App.tsx:3014, packages/excalidraw/components/App.tsx:3076, packages/excalidraw/components/App.tsx:3083. `pending` is not stored on the element (packages/excalidraw/components/App.tsx:2931); a missing entry reads as `error` (packages/excalidraw/components/App.tsx:1855) |
| Library item | `published`, `unpublished` (packages/excalidraw/types.ts:557) | `unpublished` on add (packages/excalidraw/actions/actionAddToLibrary.ts:40, packages/excalidraw/components/LibraryMenu.tsx:104); `published` after submit (packages/excalidraw/components/LibraryMenuHeaderContent.tsx:152); defaults on load (packages/excalidraw/data/restore/library.ts:45). No write from `published` to `unpublished` found |
| Element existence | `isDeleted` true / false | delete (packages/excalidraw/actions/actionDeleteSelected.tsx:80), clear canvas (packages/excalidraw/actions/actionCanvas.tsx:100), eraser (packages/excalidraw/components/App.tsx:10636), remove frame (packages/excalidraw/actions/actionFrame.ts:204), load repair (packages/excalidraw/data/restore/elements.ts:96), unwrap and its return (packages/excalidraw/components/App.wrap.ts:261, packages/excalidraw/components/App.wrap.ts:331) |
| Pending erasure | `elementsPendingErasure` set (packages/element/src/types.ts:812) | packages/excalidraw/components/App.tsx:7641, committed at packages/excalidraw/components/App.tsx:10636 |
| Element lock | `locked` | packages/excalidraw/actions/actionElementLock.ts:100, packages/excalidraw/actions/actionElementLock.ts:183 |
| Collaboration | `isCollaboratingAtom` boolean (excalidraw-app/collab/Collab.tsx:107) | on: excalidraw-app/collab/Collab.tsx:639, with local save paused at excalidraw-app/collab/Collab.tsx:640; off: excalidraw-app/collab/Collab.tsx:466, save resumed at excalidraw-app/collab/Collab.tsx:473 |
| User presence `UserIdleState` | `active`, `away`, `idle` (packages/common/src/constants.ts:733) | excalidraw-app/collab/Collab.tsx:1178, excalidraw-app/collab/Collab.tsx:1185, excalidraw-app/collab/Collab.tsx:1190 |
| Follow | `FOLLOW`, `UNFOLLOW` (packages/excalidraw/types.ts:587) | excalidraw-app/collab/Collab.tsx:1379, excalidraw-app/collab/Collab.tsx:1385 |
| Bind mode | `inside`, `orbit`, `skip` (packages/element/src/types.ts:360) | packages/excalidraw/components/App.tsx:1170, packages/excalidraw/components/App.tsx:1218, packages/excalidraw/components/App.tsx:1292 |
| History capture | `IMMEDIATELY`, `NEVER`, `EVENTUALLY` (packages/history/src/captureUpdate.ts:5) | set by each action result, `captureUpdate` (packages/excalidraw/actions/types.ts:30) |
| Chat message | `isGenerating`, `error`, `errorType`, `warningType` as separate optional fields (packages/excalidraw/components/TTDDialog/types.ts:30) | packages/excalidraw/components/TTDDialog/Chat/useChatAgent.ts:47 for the error type; other writes not traced |
| Bucket fill failure | `no_owner`, `open_region`, `too_complex`, `too_small`, `invalid_polygon` (packages/element/src/bucketFill.ts:173) | result value, not a stored state |

**[I]** No declared state machine was seen for these: transitions are literal assignments in the places listed.

## Where business logic lives

| concept | layer that holds the logic |
| --- | --- |
| Element, binding, frames, groups, sticky-note layout | functions in the element package: `packages/element/src/binding.ts` (3798 lines), `packages/element/src/frame.ts`, `packages/element/src/groups.ts`, `packages/element/src/stickyNote.ts`. Types are plain read-only records without methods (packages/element/src/types.ts:56) |
| Which elements may bind, hold text, or be frame members | type-check functions (packages/element/src/typeChecks.ts:201, packages/element/src/typeChecks.ts:257, packages/element/src/typeChecks.ts:430) |
| User operations | action objects in `packages/excalidraw/actions/` (`Action`, packages/excalidraw/actions/types.ts:168) and the `App` component (`packages/excalidraw/components/App.tsx`, 11593 lines), e.g. eraser commit (packages/excalidraw/components/App.tsx:10636) and AI generation (packages/excalidraw/components/App.tsx:2972) |
| Locking several elements together | inside the action itself (packages/excalidraw/actions/actionElementLock.ts:49) |
| Repair of invalid data | load-time functions in `packages/excalidraw/data/restore/` (packages/excalidraw/data/restore/elements.ts:45, packages/excalidraw/data/restore/relations.ts:148) |
| Conflict resolution | `shouldDiscardRemoteElement` in the editor's data layer (packages/excalidraw/data/reconcile.ts:23), called from the app's save to storage (excalidraw-app/data/firebase.ts:225) |
| Room life cycle | React component `Collab` (excalidraw-app/collab/Collab.tsx:152) with `Portal` (excalidraw-app/collab/Portal.tsx:38); turn-taking for newcomers in `JoinAnswers` (excalidraw-app/collab/joinAnswers.ts:42) |
| Which data goes to which store | table `APP_STATE_STORAGE_CONF` with `browser`, `export`, `server` (packages/excalidraw/appState.ts:215) |
| Precedence of link, room and local data at start | `initializeScene` in the app component file (excalidraw-app/App.tsx:218) |
| Library merge and allowed sources | `packages/excalidraw/data/library.ts` (packages/excalidraw/data/library.ts:145, packages/excalidraw/data/library.ts:54). "Published" is assigned in a UI component (packages/excalidraw/components/LibraryMenuHeaderContent.tsx:152) |
| Undo / redo | separate package (packages/history/src/history.ts:91) |
| Database | access rules only: `get, write: if true`, `list: if false` (firebase-project/firestore.rules:5, firebase-project/firestore.rules:7). No content validation in the rule files |

**[I]** There is a domain vocabulary (`packages/element/src/types.ts`) and a function library around it, but no layer of domain objects guarding their own rules. For collaboration, sharing and the library, logic sits in UI components and data adapters.

## Unknowns

- **[U]** What the socket server, share-link backend, library backend, AI backend and Excalidraw+ call these concepts: their code is not in the repository. The names above are the client's side.
- **[U]** Retention or expiry of rooms, shared links and `/migrations/` uploads: no expiry field in the stored shapes read (excalidraw-app/data/firebase.ts:86, excalidraw-app/components/ExportToExcalidrawPlus.tsx:54).
- **[U]** What makes a shareable link "read-only" (packages/excalidraw/locales/en.json:468). In the code read, opening one loads a local copy that replaces the current drawing (excalidraw-app/App.tsx:262); no update call for an existing link was found in `excalidraw-app/data/index.ts`.
- **[U]** Whether `published` is meant to mean "submitted by me" or "not mine".
- **[U]** Copy without a reference in the searched source, so possibly unused: "Get shareable link" (packages/excalidraw/locales/en.json:252), "Create new room" (packages/excalidraw/locales/en.json:267), "Loading external drawing will replace…" (packages/excalidraw/locales/en.json:296), "Live-collaboration session is now in progress." (packages/excalidraw/locales/en.json:451), crow's-foot labels (packages/excalidraw/locales/en.json:62). Keys can be built dynamically (e.g. packages/excalidraw/components/Section.tsx:15), and hosts outside the scope may use them.
- **Not covered:** fonts, text editing internals, minimap, snapping, colour picker and viewport vocabulary beyond type names; `packages/utils/`.

## Commands

- `cat -n`, `sed -n`, `ls`, `wc -l` on the files named above.
- `rg` for exported names (`^export (const|type|class|enum|interface|function)`), `status`, `isDeleted: `, `locked: `, `bindMode: `, `UserIdleState.`, `trackEvent(`, `VITE_APP_`, `.on(` / `emit(`, `magicframe`, `crowfoot|cardinality_`, `isInCall`, `whiteboard`, `label: "`, `t("`.
- A read-only Python script counting words in `en.json` values and listing keys with no literal reference outside tests.
- A script checking that every cited file and line exists; cited lines were printed and compared with the claims.
