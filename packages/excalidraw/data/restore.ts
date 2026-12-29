import type { OrderedExcalidrawElement } from "@excalidraw/element/types";

import type { BinaryFiles } from "../types";

import type { RestoredAppState } from "./restore/appState";

// Entry file for ./restore/*. Don't add ./restore/index.ts: it'd be unclear
// whether "./restore" means this file or the folder.
export {
  AllowedExcalidrawActiveTools,
  restoreAppState,
} from "./restore/appState";
export { bumpElementVersions } from "./restore/versions";
export { restoreElement } from "./restore/element";
export { restoreElements } from "./restore/elements";
export { restoreLibraryItems } from "./restore/library";

export type RestoredDataState = {
  elements: OrderedExcalidrawElement[];
  appState: RestoredAppState;
  files: BinaryFiles;
};
