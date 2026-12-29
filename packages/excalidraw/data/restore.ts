import type { OrderedExcalidrawElement } from "@excalidraw/element/types";

import type { BinaryFiles } from "../types";

import type { RestoredAppState } from "./restore/appState";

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
