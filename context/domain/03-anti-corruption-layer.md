---
title: Keep Firebase behind one door
created: 2026-12-29
type: refactor-plan
source: context/domain/domain-distillation.md
head: e1c5e2191
status: plan only; not implemented
---

# Keep Firebase behind one door: refactoring plan

`app/` = `excalidraw-app/`. No product code was changed.

## In short

Excalidraw's web app stores live rooms and images in Firebase, a Google service. The Firebase _package_ is imported in only two files, which looks tidy. What has spread is _knowledge_ of Firebase: its names, folder paths, error texts and types reach the live-room code, the start of the app and an export button. The plan puts all of that behind a small interface that speaks Excalidraw's own language, such as "save this room's scene".

## Which dependency, and why this one

Counted in product code, without tests. React is left out: it is the framework the app is built on.

| dependency | where it is known | cost to replace | do the documents want it replaceable? | verdict |
| --- | --- | --- | --- | --- |
| **Firebase** | Package in 2 files. Names, paths, types or error texts in 5 more, across 4 areas: app start, live room, components, data | High: stored rooms, images, links | Partly: self-hosting is a stated direction | **Chosen** |
| Mermaid converter | Package in 4 files of the editor; one import reaches into its internals (`packages/excalidraw/components/TTDDialog/types.ts:5`) | Medium | No statement found. Published by the same organisation | Second |
| socket.io | Package in 4 files; its `Socket` type reaches storage (`app/data/firebase.ts:29`) | Medium | Same as Firebase | Partly solved by this plan |
| radix-ui | 26 files, all in the editor's components | High | No statement found | Stays in one layer |
| jotai | 2 files, behind the project's own modules, enforced by lint (`.eslintrc.json:29-35`) | Low | – | The good example to copy |

**What weakens the choice.** No document says "Firebase must be replaceable". The nearest is: "self-hosting your own instance doesn't support sharing or collaboration features" and "We are working towards providing a full-fledged solution for self-hosting" (`dev-docs/docs/introduction/development.mdx:94`, `:96`). Counting imports alone would point to another package. The case rests on what the code knows, not on how often it imports.

## Where it leaks today

| # | leak | where | why it matters |
| --- | --- | --- | --- |
| 1 | **The live room recognises "drawing too big" from Firebase's error text**: `/is longer than.*?bytes/` | `app/collab/Collab.tsx:383` | If Google rewords the message, users get a vaguer error, and nothing else fails |
| 2 | Storage paths are built by callers. Rooms and share links each have a constant, and each is also typed out by hand | by hand: `app/collab/Collab.tsx:183`, `app/data/index.ts:303`; constant: `app/collab/Collab.tsx:192`, `app/App.tsx:518`; no constant at all: `app/components/ExportToExcalidrawPlus.tsx:52`, `:74` | Changing a path means finding every copy |
| 3 | A Firebase type is part of a shared function | `app/data/firebase.ts:80` (`UploadMetadata`) | The export button has to know Firebase's metadata format |
| 4 | The vendor's name is in the app's own vocabulary | `saveCollabRoomToFirebase`, `queueSaveToFirebase`, `fetchImageFilesFromFirebase` in `app/collab/Collab.tsx:365`, `:1357`, `:477`; `FIREBASE_STORAGE_PREFIXES` in `app/app_constants.ts:43` | The code says _how_ it saves, not _what_ |
| 5 | Business rules live inside the Firebase file: merging edits, encryption, repair | `app/data/firebase.ts:209-241` | A second storage would have to copy them |
| 6 | Storage remembers the last save by live connection | `app/data/firebase.ts:118` | Storage depends on socket.io for no storage reason |

**A symptom in the tests.** Seven test files replace the Firebase module by hand. Their stand-in returns `Map`s (for example `app/tests/collabReconnect.test.tsx:53`), while the real function returns lists (`app/data/firebase.ts:156-157`), which the live room then reads with `.reduce` (`app/collab/Collab.tsx:201`). A typed interface would catch that mismatch.

**Already good.** Firebase is loaded only when needed (`app/data/firebaseSDK.ts`), and everything is encrypted before it arrives there. The plan keeps both.

## Design

### 1. A value in Excalidraw's own terms

```ts
// what is stored for a room: unreadable without the room key
type EncryptedScene = {
  sceneVersion: number;
  ciphertext: Uint8Array;
  iv: Uint8Array;
};
```

Only the adapter turns this into Firebase's `Bytes` and back.

### 2. A narrow interface (the port)

```ts
interface RemoteStorage {
  loadRoom(roomId: string): Promise<EncryptedScene | null>;

  // reads, lets the caller merge, and writes, as one transaction
  updateRoom(
    roomId: string,
    merge: (stored: EncryptedScene | null) => Promise<EncryptedScene>,
  ): Promise<EncryptedScene>;

  uploadImages(
    owner: ImageOwner,
    images: EncryptedImage[],
  ): Promise<UploadResult>;
  downloadImages(owner: ImageOwner, ids: FileId[]): Promise<DownloadResult>;

  handOverToPlus(id: string, scene: Blob, name: string): Promise<void>;
}

type ImageOwner =
  | { kind: "room"; id: string }
  | { kind: "shareLink"; id: string }
  | { kind: "plusHandOver"; id: string };

class SceneTooLargeError extends Error {}
class StorageUnavailableError extends Error {}
```

Callers say _whose_ image it is. Only the adapter knows the folder.

### 3. Who does what

```text
Collab.tsx, App.tsx, ShareLink, ExportToPlus
        |  "save this room"
roomScene.ts      merge edits, encrypt, repair, remember the last saved version
        |  EncryptedScene
RemoteStorage     the interface
        |
remoteStorage/firebase/   paths, Bytes, transactions, download address, error texts
```

- **Merging stays safe.** `updateRoom` keeps reading and writing in one transaction, as today (`app/data/firebase.ts:209`). Firebase may run `merge` more than once, so it must not change anything outside itself.
- **The last saved version** belongs to one visit to a room. `roomScene.ts` keeps it, reset on each new connection, so storage no longer needs `Socket`.

### 4. The "too big" question, settled from the Firebase documentation

- A Firestore document can hold at most 1 MiB, and one field at most 1,048,487 bytes ([limits](https://firebase.google.com/docs/firestore/quotas)).
- Its documented error codes are general ones such as `invalid-argument`, with none for size. The commit that added the text match says the same: "firestore doesn't return a specific error code when size exceeded" (`08afb857c`).

**Decision: the adapter measures the encrypted scene before sending it** and throws `SceneTooLargeError`. The match on the error text stays as a fallback, inside the adapter only. This also names a rule no document states: **a live room holds at most about 1 MiB of encrypted drawing, images not included.**

## Before and after

| place | before | after |
| --- | --- | --- |
| Live room, saving | `saveToFirebase(portal, ...)` | `roomScene.save(...)` |
| Live room, too big | Reads Firebase's error text | `catch SceneTooLargeError` |
| Images | Caller builds `files/rooms/<id>` | `{ kind: "room", id }` |
| Export to Excalidraw+ | Builds Firebase metadata | `handOverToPlus(id, scene, name)` |
| Tests | Seven hand-made replacements of the module | One in-memory `RemoteStorage`, checked by types |

The screens still receive finished answers, never a Firebase object.

## Proof that it is contained

Product files that mention Firebase:

| file | today | after |
| --- | --- | --- |
| `app/data/firebase.ts`, `app/data/firebaseSDK.ts` | yes | moved to `app/data/remoteStorage/firebase/` |
| `app/collab/Collab.tsx` | yes | **no** |
| `app/App.tsx` | yes | **no** |
| `app/data/index.ts` | yes | **no** |
| `app/components/ExportToExcalidrawPlus.tsx` | yes | **no** |
| `app/app_constants.ts` | yes | **no** |
| `app/vite-env.d.ts`, `app/vite.config.mts`, `.env.*` | yes | yes: settings and build, not logic |

**Done when:** a case-insensitive search for `firebase` in `excalidraw-app/`, leaving out tests and the settings files above, finds only `app/data/remoteStorage/`. A lint rule like the one for jotai keeps it that way.

Replacing Firebase would then mean writing a second adapter. It would still need new settings, and moving the rooms and images already stored.

## Phases

Behaviour stays the same in every phase, except that phase 3 makes the "too big" check more reliable.

1. **Record today's behaviour.** Tests with a fake Firebase SDK: first save, save merged with a stored scene, load, one failed image, "too big". Paths and stored fields are checked exactly, because existing rooms and links depend on them.
2. **Add the interface and the Firebase adapter**, using the old code inside.
3. **Move the "too big" check** into the adapter. Test first: exactly at the limit, one byte over, and the text fallback.
4. **Move merging, encryption and the last saved version** to `roomScene.ts`.
5. **Switch the callers, one at a time:** share link, app start, Excalidraw+ export, live room last.
6. **Replace the seven test stand-ins** with the in-memory version, then add the lint rule.

Checks after each phase: existing tests, `pnpm test:typecheck`, lint. At the end, a manual live room with two browsers.

## Not included

- Replacing Firebase, or offering self-hosting.
- Changing stored paths, fields or the access rules in `firebase-project/`.
- The share-link server for scenes (`json.excalidraw.com`), which is a separate service.
- socket.io inside the live room, apart from leak 6.
- Share links reporting success when an image failed (R-11). The new `UploadResult` makes it visible, but changing it is a product decision (Q-10).

## Risks

- **The live room is the riskiest file here**, so it moves last.
- **A wrong path would make existing images unreachable.** Phase 1 guards this.
- **The benefit is indirect.** Users see almost no difference. The gain is easier testing, clearer code and a real option to self-host. The plan for the saved drawing (`02-invariant-aggregate-refactor.md`) helps users directly and should come first.

## Decision made by the owner (2026-12-29)

| question | decision | reason |
| --- | --- | --- |
| Which plan comes first: the saved drawing (`02`) or this one? | The saved drawing | It loses work today. The Firebase plan touches a Core feature, but nothing there is broken |
