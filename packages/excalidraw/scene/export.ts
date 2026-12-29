import { rough } from "@excalidraw/sloppy";

import {
  FRAME_STYLE,
  FONT_FAMILY,
  SVG_NS,
  THEME,
  MIME_TYPES,
  COLOR_WHITE,
  DEFAULT_EXPORT_PADDING,
  arrayToMap,
  distance,
  getFontString,
  toBrandedType,
  applyDarkModeFilter,
  removeDarkModeFilter,
} from "@excalidraw/common";

import {
  getCommonBounds,
  getElementAbsoluteCoords,
  Scene,
} from "@excalidraw/element";

import {
  getInitializedImageElements,
  getLineWidth,
  getNonDeletedElements,
  getRenderEnvironment,
  updateImageCache,
} from "@excalidraw/element";

import { newElementWith } from "@excalidraw/element";

import { isFrameLikeElement } from "@excalidraw/element";

import {
  getElementsOverlappingFrame,
  getFrameLikeElements,
  getFrameLikeTitle,
  getRootElements,
} from "@excalidraw/element";

import { syncInvalidIndices } from "@excalidraw/element";

import { type Mutable } from "@excalidraw/common/utility-types";

import { newTextElement } from "@excalidraw/element";

import type { RenderEnvironment } from "@excalidraw/element";

import type {
  ExcalidrawFrameLikeElement,
  ExcalidrawTextElement,
  NonDeleted,
  NonDeletedExcalidrawElement,
  NonDeletedSceneElementsMap,
  Theme,
} from "@excalidraw/element/types";

import { cleanAppStateForExport } from "../appState";
import { canvasToBlob } from "../data/blob";
import { encode, stringToBase64 } from "../data/encode";
import { serializeAsJSON } from "../data/json";
import { restoreAppState, restoreElements } from "../data/restore";
import { encodePngMetadata } from "../data/image";
import { CanvasError } from "../errors";

import { Fonts, getExportFontResolvers } from "../fonts";

import {
  renderStaticScene,
  renderStaticSceneInBatches,
} from "../renderer/staticScene";
import { renderSceneToSvg } from "../renderer/staticSvgScene";

import {
  copyBlobToClipboardAsPng,
  copyTextToSystemClipboard,
  copyToClipboard,
} from "../clipboard";

import { getExportLayout } from "./exportLayout";
import { isPngSizeSupported, renderTiledPng, shouldTilePng } from "./tiledPng";

import type { FontResolvers } from "../fonts";

import type { ExportSizeConfig, ExportSizeOptions } from "./exportLayout";

import type { RenderableElementsMap, StaticSceneRenderConfig } from "./types";

import type { AppState, BinaryFiles, NormalizedZoomValue } from "../types";

const DEFAULT_ZOOM_VALUE = 1 as NormalizedZoomValue;

const truncateText = (
  element: NonDeleted<ExcalidrawTextElement>,
  maxWidth: number,
  renderEnvironment: RenderEnvironment,
) => {
  if (element.width <= maxWidth) {
    return element;
  }
  const font = getFontString({
    fontFamily: element.fontFamily,
    fontSize: element.fontSize,
  });

  let text = element.text;

  if (getLineWidth(text, font, renderEnvironment) > maxWidth) {
    // we iterate from the right, removing characters one by one instead
    // of building the string up. This assumes that it's more likely
    // your frame names will overflow by not that many characters
    // (if ever), so it should be faster this way. Down to just the ellipsis,
    // and no label at all where even that overflows the frame.
    let truncated = "";
    for (let i = text.length; i >= 0; i--) {
      const newText = `${text.slice(0, i)}...`;
      if (getLineWidth(newText, font, renderEnvironment) <= maxWidth) {
        truncated = newText;
        break;
      }
    }
    text = truncated;
  }
  return newElementWith(element, { text, width: maxWidth });
};

/**
 * When exporting frames, we need to render frame labels which are currently
 * being rendered in DOM when editing. Adding the labels as regular text
 * elements seems like a simple hack. In the future we'll want to move to
 * proper canvas rendering, even within editor (instead of DOM).
 */
const addFrameLabelsAsTextElements = (
  elements: readonly NonDeletedExcalidrawElement[],
  opts: { theme: Theme; renderEnvironment: RenderEnvironment },
) => {
  const nextElements: NonDeletedExcalidrawElement[] = [];
  for (const element of elements) {
    if (isFrameLikeElement(element)) {
      let textElement: Mutable<NonDeleted<ExcalidrawTextElement>> =
        newTextElement({
          x: element.x,
          y: element.y - FRAME_STYLE.nameOffsetY,
          fontFamily: FONT_FAMILY.Helvetica,
          fontSize: FRAME_STYLE.nameFontSize,
          lineHeight:
            FRAME_STYLE.nameLineHeight as ExcalidrawTextElement["lineHeight"],
          strokeColor:
            opts.theme === THEME.DARK
              ? // the renderer applies the dark mode filter to element
                // colors, so revert it upfront to end up with the color
                // the editor uses for frame names
                removeDarkModeFilter(FRAME_STYLE.nameColorDarkTheme)
              : FRAME_STYLE.nameColorLightTheme,
          text: getFrameLikeTitle(element),
          renderEnvironment: opts.renderEnvironment,
        });
      textElement.y -= textElement.height;

      textElement = truncateText(
        textElement,
        element.width,
        opts.renderEnvironment,
      );

      nextElements.push(textElement);
    }
    nextElements.push(element);
  }

  return nextElements;
};

const getFrameRenderingConfig = (
  exportingFrame: ExcalidrawFrameLikeElement | null,
  frames: ExportSceneBaseConfig["frames"],
): AppState["frameRendering"] => ({
  enabled: true,
  outline: exportingFrame ? false : frames?.outline ?? true,
  name: exportingFrame ? false : frames?.name ?? true,
  clip: exportingFrame ? true : frames?.clip ?? true,
});

const prepareElementsForRender = ({
  elements,
  exportingFrame,
  frameRendering,
  theme,
  renderEnvironment,
}: {
  elements: readonly NonDeletedExcalidrawElement[];
  exportingFrame: ExcalidrawFrameLikeElement | null | undefined;
  frameRendering: AppState["frameRendering"];
  theme: Theme;
  renderEnvironment: RenderEnvironment;
}) => {
  let nextElements: readonly NonDeletedExcalidrawElement[];

  if (exportingFrame) {
    nextElements = getElementsOverlappingFrame(
      elements,
      exportingFrame,
      arrayToMap(elements),
    );
  } else if (frameRendering.enabled && frameRendering.name) {
    nextElements = addFrameLabelsAsTextElements(elements, {
      theme,
      renderEnvironment,
    });
  } else {
    nextElements = elements;
  }

  return nextElements;
};

// ---------------------------------------------------------------------------
// Types for the new API
// ---------------------------------------------------------------------------

export type ExportSceneData = {
  elements: readonly NonDeletedExcalidrawElement[];
  /**
   * The scene settings a `.excalidraw` file stores (`viewBackgroundColor`,
   * grid settings) — not editor state. Used as the default background
   * (`canvasBackgroundColor`) and embedded with the scene (`embedScene`).
   * Anything else passed in is ignored; rendering options go to `config`.
   */
  appState?: ReturnType<typeof cleanAppStateForExport>;
  files?: BinaryFiles | null;
};

/**
 * The host capabilities an export uses, shared by every format: e.g. for test
 * environments, Node.js or another window.
 *
 * Unlike the editor's `renderEnvironment` prop, this needn't be the same
 * object across exports (e.g. on a server): exports draw without the element
 * caches keyed by an environment, and measure little text. Passing a complete
 * one (`createCanvas` and `createImage`) as-is, as the editor does, only keeps
 * its measuring caches warm.
 */
type ExportEnvironment = {
  /**
   * Creates the canvas a canvas/PNG/JPEG export renders into, and any canvas
   * the export measures text with (e.g. frame labels, embed placeholders).
   *
   * Do not set `canvas.width/height` or modify the canvas context as that's
   * handled by Excalidraw.
   *
   * Defaults to `document.createElement("canvas")`.
   */
  createCanvas?: RenderEnvironment["createCanvas"];
  /**
   * Creates the images that image elements are decoded into.
   *
   * Defaults to `new Image()`.
   */
  createImage?: RenderEnvironment["createImage"];
  /**
   * Creates the paths that freedraw elements are filled through.
   *
   * Defaults to the global `Path2D`.
   */
  createPath?: RenderEnvironment["createPath"];
  /**
   * The document an SVG export is built in, e.g. a popout window's or,
   * outside the browser, a DOM implementation's (such as `linkedom`).
   *
   * Defaults to the global `document`.
   */
  document?: RenderEnvironment["document"];
  /**
   * Measures text (frame labels, embed placeholders), e.g. where there is no
   * canvas to measure on.
   *
   * Defaults to the global provider set with `setCustomTextMetricsProvider`,
   * else to measuring on a canvas from `createCanvas`.
   */
  textMetrics?: RenderEnvironment["textMetrics"];
  /**
   * Loads the fonts the exported elements use, before rendering.
   *
   * Defaults to loading them through the browser's
   * [FontFace API](https://developer.mozilla.org/en-US/docs/Web/API/FontFace).
   */
  loadFonts?: () => Promise<void>;
};

type ExportSceneBaseConfig = {
  /**
   * @default "light"
   */
  theme?: Theme;
  /**
   * Canvas background. Valid values are:
   *
   * - `undefined` - the background of "appState.viewBackgroundColor" is used.
   * - `false` - no background is used (transparent). Not supported for JPEG,
   *   which falls back to the default.
   * - `string` - should be a valid CSS color.
   *
   * Specified in light-theme terms: `theme: "dark"` transforms it like any
   * other scene color. Only affects the rendered image, not the embedded
   * scene (`embedScene`).
   *
   * @default undefined
   */
  canvasBackgroundColor?: string | false;
  /**
   * Canvas padding in pixels. Affected by `scale`.
   *
   * When `fit` is `none`, padding is added around the content bounding box,
   * or around the `width`/`height` frame if set — in which case the content
   * may overflow the frame, thus right or bottom padding may be ignored.
   *
   * When `fit` is `contain`, or `maxWidthOrHeight`/`widthOrHeight` is set,
   * padding is subtracted from the target size (so the export doesn't exceed
   * it, `scale` aside), and serves as a minimum distance between the content
   * and the canvas edges — it may be exceeded on one axis to maintain the
   * aspect ratio. It is recommended to set `position` to `center` when using
   * `fit: "contain"`.
   *
   * @default 10
   */
  padding?: number;
  // -------------------------------------------------------------------------
  /**
   * A multiplier to increase/decrease the frame dimensions
   * (content resolution).
   *
   * For example, if your canvas is 300x150 and you set scale to 2, the
   * resulting size will be 600x300.
   *
   * Can be a function, which receives the export dimensions at scale 1
   * (padding included) and returns the multiplier — e.g. to cap the output
   * by a pixel budget.
   *
   * @default 1
   */
  scale?: number | ((width: number, height: number) => number);
  /**
   * Host environment overrides, e.g. for test environments or Node.js.
   */
  environment?: ExportEnvironment;
  /**
   * Resolvers for custom (provider-qualified) font families, keyed by provider
   * id - without the matching resolver that text falls back to a generic font.
   * Pass the same resolvers given to `fontProviders`.
   *
   * Rather than passing them to every export, register them once with
   * `registerFontResolvers()`. What is passed here wins over a registered
   * resolver for the same provider.
   *
   * Needed even when an editor on the page has the fonts registered, if
   * exporting through `@excalidraw/utils` - it ships its own copy of the font
   * registry (and of the registered resolvers).
   *
   * Exports render persisted geometry as-is - text measured before its font
   * loaded keeps those (fallback-derived) measurements.
   */
  fontResolvers?: FontResolvers;

  exportingFrame?: NonDeleted<ExcalidrawFrameLikeElement> | null;
  /**
   * Which frame decorations to render. Ignored when exporting a single frame
   * (`exportingFrame`), which renders neither its name nor outline, and clips
   * to it.
   *
   * @default { name: true, outline: true, clip: true }
   */
  frames?: { name?: boolean; outline?: boolean; clip?: boolean };
};

/**
 * The ways to size the export — only one can be used. The positioning options
 * (`fit`, `position`, `x`, `y`, `origin`) belong to `width`/`height` (or no
 * size option).
 */
export type ExportSceneConfig = ExportSceneBaseConfig & ExportSizeConfig;

/**
 * The render environment of an export: `config.environment` over the browser
 * defaults.
 */
const getExportRenderEnvironment = (
  environment: ExportEnvironment | undefined,
): RenderEnvironment => {
  // a complete one (e.g. the editor's) is used as-is, keeping the caches
  // keyed by its identity
  if (environment?.createCanvas && environment.createImage) {
    return environment as RenderEnvironment;
  }
  const defaults = getRenderEnvironment();
  return {
    createCanvas: environment?.createCanvas ?? defaults.createCanvas,
    createImage: environment?.createImage ?? defaults.createImage,
    createPath: environment?.createPath ?? defaults.createPath,
    document: environment?.document ?? defaults.document,
    textMetrics: environment?.textMetrics ?? defaults.textMetrics,
  };
};

/**
 * The export config the editor's export settings translate to. Internal: hosts
 * pass their own config.
 */
export const getExportConfigFromAppState = (
  appState: Pick<
    AppState,
    | "exportWithDarkMode"
    | "exportBackground"
    | "viewBackgroundColor"
    | "exportScale"
    | "frameRendering"
  >,
) => ({
  theme: appState.exportWithDarkMode ? THEME.DARK : THEME.LIGHT,
  canvasBackgroundColor: appState.exportBackground
    ? appState.viewBackgroundColor
    : (false as const),
  scale: appState.exportScale,
  frames: appState.frameRendering.enabled
    ? appState.frameRendering
    : { name: false, outline: false, clip: false },
});

// ---------------------------------------------------------------------------
// Internal helper to configure export dimensions
// ---------------------------------------------------------------------------

const configExportDimension = async ({
  data,
  config,
  renderEnvironment,
  preview,
}: {
  data: ExportSceneData;
  config?: ExportSceneConfig;
  preview?: ExportPreview;
  /** measures what the export adds (frame labels) */
  renderEnvironment: RenderEnvironment;
}) => {
  // clone (widened, as the size options get normalized below)
  const cfg: ExportSceneBaseConfig & ExportSizeOptions = Object.assign(
    {},
    config,
  );

  const { exportingFrame } = cfg;

  // exports never record resolution failures - a transient one must not mark
  // the family failed for a live editor sharing the page-scoped failure set
  const fontResolvers = getExportFontResolvers(cfg.fontResolvers);
  // The fonts go into the document the export draws in: a canvas can't use
  // the faces of another one (i.e. an editor in a popout window, whose
  // exports would otherwise load them into the opener's). A document without
  // a font set (a DOM implementation's) is left to the defaults.
  const fontsDocument = renderEnvironment.document?.fonts
    ? renderEnvironment.document
    : undefined;
  const fonts = new Fonts(new Scene(), fontResolvers, undefined, {
    ownerDocument: fontsDocument,
  });

  // resolve custom families before `restore` - a programmatic text element
  // (one without `lineHeight`/`height`) derives its line height from the
  // family metrics, which only exist once registered
  // (not for what won't be exported: `data.elements` may hold deleted ones)
  const exportedElements = data.elements.filter(
    (element) => !element.isDeleted,
  );
  if (Object.keys(fontResolvers).length) {
    await Fonts.registerElementsFonts(exportedElements, fonts, {
      recordFailure: false,
    });
  }
  // nothing else would tell: the text just comes out in another font
  Fonts.warnAboutUnresolvableFonts(exportedElements, fonts);

  // restore elements (normalizes & drops invisible elements) and filter out
  // deleted ones. The type contract requires non-deleted elements already,
  // but types alone don't protect JS consumers passing raw scene data.
  // These are also what SVG export embeds (`embedScene`).
  const elements = preview?.elements ?? restoreExportElements(data.elements);

  // initialize defaults
  // ---------------------------------------------------------------------------

  // only the scene settings a file stores are taken from `data.appState`, so
  // that editor state passed in (e.g. a live AppState) can't affect the
  // output; everything else the renderers read is a default
  const appState = restoreAppState(
    cleanAppStateForExport(data.appState ?? {}),
    null,
  );

  const theme = cfg.theme ?? THEME.LIGHT;

  // the background the scene is rendered against. Used even when the
  // background isn't painted, to fake holes in elements (e.g. outline
  // arrowheads covering the arrow's shaft), so they keep looking the same.
  const backgroundColor =
    cfg.canvasBackgroundColor || appState.viewBackgroundColor || COLOR_WHITE;
  // "transparent" = no background (also when the scene's background is set
  // to transparent)
  const paintedBackgroundColor =
    cfg.canvasBackgroundColor === false ? "transparent" : backgroundColor;

  const frameRendering = getFrameRenderingConfig(
    exportingFrame ?? null,
    cfg.frames,
  );
  // when exporting a frame, everything drawn is clipped to the frame as a
  // whole, with square corners (see `prepareCanvasExport`/`exportToSvg`) — the
  // per-element frame clips would round the corners of the content
  if (exportingFrame) {
    frameRendering.clip = false;
  }

  const elementsForRender =
    preview?.elementsForRender ??
    prepareElementsForRender({
      elements,
      exportingFrame,
      theme,
      frameRendering,
      renderEnvironment,
    });

  if (exportingFrame) {
    cfg.padding = 0;
  }

  // ---------------------------------------------------------------------------

  // load font faces before continuing, by default leverages browsers' [FontFace API](https://developer.mozilla.org/en-US/docs/Web/API/FontFace)
  if (cfg.environment?.loadFonts) {
    await cfg.environment.loadFonts();
  } else {
    await Fonts.loadElementsFonts(elements, fonts, { recordFailure: false });
  }

  const bounds =
    preview?.bounds ??
    getCanvasSize(
      exportingFrame ? [exportingFrame] : getRootElements(elementsForRender),
    );

  const {
    x,
    y,
    contentWidth,
    contentHeight,
    exportWidth,
    exportHeight,
    exportScale,
    normalizedPadding,
  } = getExportLayout({ bounds, options: cfg });

  return {
    config: cfg,
    // the restored & non-deleted-filtered elements — use these (not
    // `data.elements`) for all rendering purposes
    elements,
    normalizedPadding,
    contentWidth,
    contentHeight,
    exportWidth,
    exportHeight,
    exportScale,
    x,
    y,
    elementsForRender,
    appState,
    frameRendering,
    backgroundColor,
    paintedBackgroundColor,
    theme,
    fonts,
  };
};

// ---------------------------------------------------------------------------
// Canvas and raster exports
// ---------------------------------------------------------------------------

const prepareCanvasExport = async (
  { data, config }: { data: ExportSceneData; config?: ExportSceneConfig },
  preview?: ExportPreview,
) => {
  const renderEnvironment = getExportRenderEnvironment(config?.environment);

  const {
    config: cfg,
    elements,
    normalizedPadding,
    contentWidth: width,
    contentHeight: height,
    exportWidth,
    exportHeight,
    exportScale,
    x,
    y,
    elementsForRender,
    appState,
    frameRendering,
    backgroundColor,
    paintedBackgroundColor,
    theme,
  } = await configExportDimension({ data, config, renderEnvironment, preview });

  const canvas = renderEnvironment.createCanvas();

  // Request a CPU-backed context before anything else (rough.canvas() below)
  // creates one without options. Chrome's GPU canvas backend (Skia Graphite)
  // antialiases paths with 4x MSAA, so GPU-backed exports come out jaggy, and
  // large ones also allocate multisample buffers many times the bitmap's size
  // in GPU memory. The pixels are read back to the CPU for encoding anyway.
  canvas.getContext("2d", { willReadFrequently: true });

  const { imageCache } = await updateImageCache({
    imageCache: new Map(),
    fileIds: getInitializedImageElements(elementsForRender).map(
      (element) => element.fileId,
    ),
    files: data.files || {},
    createImage: renderEnvironment.createImage,
  });

  const scene: StaticSceneRenderConfig = {
    canvas,
    rc: rough.canvas(canvas),
    elementsMap: toBrandedType<RenderableElementsMap>(
      arrayToMap(elementsForRender),
    ),
    allElementsMap: toBrandedType<NonDeletedSceneElementsMap>(
      arrayToMap(syncInvalidIndices(elements)),
    ),
    visibleElements: elementsForRender,
    scale: exportScale,
    appState: {
      ...appState,
      frameRendering,
      width,
      height,
      offsetLeft: 0,
      offsetTop: 0,
      scrollX: -x + normalizedPadding,
      scrollY: -y + normalizedPadding,
      zoom: { value: DEFAULT_ZOOM_VALUE },
      shouldCacheIgnoreZoom: false,
      theme,
      // "transparent" makes bootstrapCanvas clear the canvas
      viewBackgroundColor: paintedBackgroundColor,
    },
    renderConfig: {
      canvasBackgroundColor: backgroundColor,
      clipToFrame: cfg.exportingFrame ?? null,
      scale: exportScale,
      renderEnvironment,
      imageCache,
      renderGrid: false,
      isExporting: true,
      // empty disables embeddable rendering
      embedsValidationStatus: new Map(),
      elementsPendingErasure: new Set(),
      pendingFlowchartNodes: null,
      theme,
    },
  };

  // Round before choosing a render target. Assigning a fractional dimension
  // to a canvas truncates it (e.g. 28.999999999999996 loses a pixel).
  return {
    scene,
    width: Math.max(1, Math.round(exportWidth)),
    height: Math.max(1, Math.round(exportHeight)),
  };
};

type CanvasExport = Awaited<ReturnType<typeof prepareCanvasExport>>;

const renderExportCanvas = ({ scene, width, height }: CanvasExport) => {
  scene.canvas.width = width;
  scene.canvas.height = height;
  renderStaticScene(scene);
  return scene.canvas;
};

const exportToPng = async (
  target: CanvasExport,
  config?: ExportToPngConfig,
) => {
  if (!shouldTilePng(target.width, target.height)) {
    try {
      return await canvasToBlob(renderExportCanvas(target));
    } catch (error) {
      // Some devices have smaller canvas limits. Retry without changing the
      // requested resolution only if the browser failed to encode the canvas.
      if (
        !(
          error instanceof CanvasError &&
          error.name === "CANVAS_POSSIBLY_TOO_BIG"
        )
      ) {
        throw error;
      }
      target.scene.canvas.height = 0;
    }
  }
  return renderTiledPng({
    ...target,
    onProgress: config?.onProgress,
    allowLargeScene: config?.allowLargeScene,
  });
};

// ---------------------------------------------------------------------------
// exportToSvg
// ---------------------------------------------------------------------------

type ExportToSvgConfig = Pick<
  ExportSceneBaseConfig,
  | "canvasBackgroundColor"
  | "padding"
  | "theme"
  | "exportingFrame"
  | "scale"
  | "frames"
  | "environment"
  | "fontResolvers"
> &
  ExportSizeConfig & {
    /**
     * if true, all embeddables passed in will be rendered when possible.
     */
    renderEmbeddables?: boolean;
    skipInliningFonts?: true;
    reuseImages?: boolean;
    /**
     * Embeds the scene into the SVG, so that it can be imported back into
     * Excalidraw.
     */
    embedScene?: boolean;
  };

const createHTMLComment = (ownerDocument: Document, text: string) => {
  // surrounding with spaces to maintain prettified consistency with previous
  // iterations
  // <!-- comment -->
  return ownerDocument.createComment(` ${text} `);
};

const exportToSvg = async ({
  data,
  config,
}: {
  data: ExportSceneData;
  config?: ExportToSvgConfig;
}) => {
  const renderEnvironment = getExportRenderEnvironment(config?.environment);

  const ownerDocument =
    renderEnvironment.document ??
    (typeof document !== "undefined" ? document : null);

  if (!ownerDocument) {
    throw new Error(
      "exportScene: no document to build the SVG in. Pass " +
        "`config.environment.document` when running outside the browser.",
    );
  }

  const {
    config: cfg,
    elements,
    normalizedPadding,
    exportWidth,
    exportHeight,
    exportScale,
    x,
    y,
    elementsForRender,
    appState,
    frameRendering,
    backgroundColor,
    paintedBackgroundColor,
    theme,
    fonts,
  } = await configExportDimension({ data, config, renderEnvironment });

  const offsetX = -(x - normalizedPadding);
  const offsetY = -(y - normalizedPadding);

  const exportWithDarkMode = theme === THEME.DARK;

  // ---------------------------------------------------------------------------
  // initialize SVG root element
  // ---------------------------------------------------------------------------

  const svgRoot = ownerDocument.createElementNS(SVG_NS, "svg");

  svgRoot.setAttribute("version", "1.1");
  svgRoot.setAttribute("xmlns", SVG_NS);
  svgRoot.setAttribute(
    "viewBox",
    `0 0 ${exportWidth / exportScale} ${exportHeight / exportScale}`,
  );
  svgRoot.setAttribute("width", `${exportWidth}`);
  svgRoot.setAttribute("height", `${exportHeight}`);

  const defsElement = ownerDocument.createElementNS(SVG_NS, "defs");

  const metadataElement = ownerDocument.createElementNS(SVG_NS, "metadata");

  svgRoot.appendChild(
    createHTMLComment(ownerDocument, "svg-source:excalidraw"),
  );
  svgRoot.appendChild(metadataElement);
  svgRoot.appendChild(defsElement);

  // ---------------------------------------------------------------------------
  // scene embed
  // ---------------------------------------------------------------------------

  // we need to serialize the "original" elements before we put them through
  // the tempScene hack which duplicates and regenerates ids
  if (config?.embedScene) {
    try {
      encodeSvgBase64Payload({
        metadataElement,
        // when embedding scene, we want to embed the (restored) supplied
        // elements which don't contain the temp frame labels. Restoring
        // keeps the ids stable. But it also requires that the exportToSvg is
        // being supplied with only the elements that we're exporting, and
        // no extra.
        payload: serializeAsJSON(elements, appState, data.files || {}, "local"),
      });
    } catch (error: any) {
      console.error(error);
    }
  }

  // ---------------------------------------------------------------------------
  // frame clip paths
  // ---------------------------------------------------------------------------

  const frameElements = getFrameLikeElements(elements);
  const { exportingFrame } = cfg;
  if (
    exportingFrame &&
    !frameElements.some((frame) => frame.id === exportingFrame.id)
  ) {
    frameElements.push(exportingFrame);
  }

  if (frameElements.length) {
    const elementsMap = arrayToMap(elements);

    for (const frame of frameElements) {
      const clipPath = ownerDocument.createElementNS(SVG_NS, "clipPath");

      clipPath.setAttribute("id", frame.id);

      const [x1, y1, x2, y2] = getElementAbsoluteCoords(frame, elementsMap);
      const cx = (x2 - x1) / 2 - (frame.x - x1);
      const cy = (y2 - y1) / 2 - (frame.y - y1);

      const rect = ownerDocument.createElementNS(SVG_NS, "rect");
      rect.setAttribute(
        "transform",
        `translate(${frame.x + offsetX} ${frame.y + offsetY}) rotate(${
          frame.angle
        } ${cx} ${cy})`,
      );
      rect.setAttribute("width", `${frame.width}`);
      rect.setAttribute("height", `${frame.height}`);

      if (!cfg.exportingFrame) {
        rect.setAttribute("rx", `${FRAME_STYLE.radius}`);
        rect.setAttribute("ry", `${FRAME_STYLE.radius}`);
      }

      clipPath.appendChild(rect);

      defsElement.appendChild(clipPath);
    }
  }

  // ---------------------------------------------------------------------------
  // inline font faces
  // ---------------------------------------------------------------------------

  const fontFaces =
    config?.skipInliningFonts !== true
      ? await Fonts.generateFontFaceDeclarations(elements, fonts, {
          recordFailure: false,
        })
      : [];

  const delimiter = "\n      "; // 6 spaces

  const style = ownerDocument.createElementNS(SVG_NS, "style");
  style.classList.add("style-fonts");
  style.appendChild(
    ownerDocument.createTextNode(`${delimiter}${fontFaces.join(delimiter)}`),
  );

  defsElement.appendChild(style);

  // ---------------------------------------------------------------------------
  // background
  // ---------------------------------------------------------------------------

  // render background rect
  if (paintedBackgroundColor !== "transparent") {
    const rect = ownerDocument.createElementNS(SVG_NS, "rect");
    rect.setAttribute("x", "0");
    rect.setAttribute("y", "0");
    rect.setAttribute("width", `${exportWidth / exportScale}`);
    rect.setAttribute("height", `${exportHeight / exportScale}`);
    rect.setAttribute(
      "fill",
      applyDarkModeFilter(paintedBackgroundColor, exportWithDarkMode),
    );
    svgRoot.appendChild(rect);
  }

  // ---------------------------------------------------------------------------
  // render elements
  // ---------------------------------------------------------------------------

  const rsvg = rough.svg(svgRoot);

  const renderEmbeddables = config?.renderEmbeddables ?? false;

  // when exporting a frame, clip everything drawn to it (its clip path has
  // square corners), as the export may be larger than the frame
  let elementsRoot: SVGElement = svgRoot;
  if (cfg.exportingFrame) {
    elementsRoot = ownerDocument.createElementNS(SVG_NS, "g");
    elementsRoot.setAttribute("clip-path", `url(#${cfg.exportingFrame.id})`);
    svgRoot.appendChild(elementsRoot);
  }

  renderSceneToSvg(
    elementsForRender,
    toBrandedType<RenderableElementsMap>(arrayToMap(elementsForRender)),
    rsvg,
    elementsRoot,
    data.files || {},
    {
      offsetX,
      offsetY,
      isExporting: true,
      renderEnvironment,
      exportWithDarkMode,
      renderEmbeddables,
      frameRendering,
      canvasBackgroundColor: backgroundColor,
      embedsValidationStatus: renderEmbeddables
        ? new Map(
            elementsForRender
              .filter((element) => isFrameLikeElement(element))
              .map((element) => [element.id, true]),
          )
        : new Map(),
      reuseImages: config?.reuseImages ?? true,
      theme,
    },
  );

  // ---------------------------------------------------------------------------

  return svgRoot;
};

// ---------------------------------------------------------------------------
// SVG payload encoding/decoding
// ---------------------------------------------------------------------------

export const encodeSvgBase64Payload = ({
  payload,
  metadataElement,
}: {
  payload: string;
  metadataElement: SVGMetadataElement;
}) => {
  const base64 = stringToBase64(
    JSON.stringify(encode({ text: payload })),
    true /* is already byte string */,
  );

  const ownerDocument = metadataElement.ownerDocument;

  metadataElement.appendChild(
    createHTMLComment(ownerDocument, `payload-type:${MIME_TYPES.excalidraw}`),
  );
  metadataElement.appendChild(
    createHTMLComment(ownerDocument, "payload-version:2"),
  );
  metadataElement.appendChild(
    createHTMLComment(ownerDocument, "payload-start"),
  );
  metadataElement.appendChild(ownerDocument.createTextNode(base64));
  metadataElement.appendChild(createHTMLComment(ownerDocument, "payload-end"));
};

// ---------------------------------------------------------------------------
// getCanvasSize / getExportSize
// ---------------------------------------------------------------------------

// calculate smallest area to fit the contents in
const getCanvasSize = (
  elements: readonly NonDeletedExcalidrawElement[],
): [x: number, y: number, width: number, height: number] => {
  const [minX, minY, maxX, maxY] = getCommonBounds(elements);
  const width = distance(minX, maxX);
  const height = distance(minY, maxY);

  return [minX, minY, width, height];
};

export type ExportContentSize = {
  width: number;
  height: number;
  padding: number;
};

const restoreExportElements = (elements: ExportSceneData["elements"]) =>
  getNonDeletedElements(
    restoreElements(elements, null, { deleteInvisibleElements: true }),
  );

type ExportPreview = ReturnType<typeof measurePreview>;

const measurePreview = (
  data: ExportSceneData,
  config: ExportSceneBaseConfig,
) => {
  const elements = restoreExportElements(data.elements);
  const { exportingFrame } = config;
  const elementsForRender = prepareElementsForRender({
    elements,
    exportingFrame,
    theme: config.theme ?? THEME.LIGHT,
    frameRendering: getFrameRenderingConfig(
      exportingFrame ?? null,
      config.frames,
    ),
    renderEnvironment: getExportRenderEnvironment(config.environment),
  });
  const bounds = getCanvasSize(
    exportingFrame ? [exportingFrame] : getRootElements(elementsForRender),
  );
  return {
    elements,
    elementsForRender,
    bounds,
    size: {
      width: bounds[2],
      height: bounds[3],
      padding: exportingFrame ? 0 : config.padding ?? DEFAULT_EXPORT_PADDING,
    },
  };
};

// The dimensions label and the preview use the same normalized elements
// and bounds. Keep the original snapshot separate for embedding and saving.
export const createExportPreview = (
  data: ExportSceneData,
  config: ExportSceneBaseConfig = {},
) => {
  let measured: ExportPreview | undefined;
  const measure = () => (measured ??= measurePreview(data, config));
  return {
    getSize: () => measure().size,
    render: async ({
      ownerWindow,
      signal,
      maxWidthOrHeight,
      withBackground,
    }: {
      ownerWindow: Window;
      signal: AbortSignal;
      maxWidthOrHeight: number;
      withBackground: boolean;
    }) => {
      const { scene, width, height } = await prepareCanvasExport(
        {
          data,
          config: {
            ...config,
            maxWidthOrHeight,
            scale: 1,
            canvasBackgroundColor: withBackground
              ? data.appState?.viewBackgroundColor
              : false,
          },
        },
        measure(),
      );
      if (signal.aborted) {
        return;
      }
      scene.canvas.width = width;
      scene.canvas.height = height;
      await renderStaticSceneInBatches(scene, ownerWindow, signal);
      return signal.aborted ? undefined : scene.canvas;
    },
  };
};

/**
 * The exact pixel dimensions `prepareCanvasExport` produces at `scale` for content
 * measured for the export preview.
 */
export const getExportSize = (
  { width, height, padding }: ExportContentSize,
  scale: number,
): { width: number; height: number } => ({
  // same arithmetic as `prepareCanvasExport` so the rounding matches
  width: Math.max(1, Math.round(width * scale + padding * 2 * scale)),
  height: Math.max(1, Math.round(height * scale + padding * 2 * scale)),
});

// The system clipboard can expand a small PNG into one or more full bitmaps.
// Allow 8K UHD while limiting one RGBA copy to 160 MB, independently of
// the PNG file limits.
export const MAX_CLIPBOARD_PIXELS = 40_000_000;
export const fitsPngClipboard = ({
  width,
  height,
}: {
  width: number;
  height: number;
}) =>
  width * height <= MAX_CLIPBOARD_PIXELS &&
  isPngSizeSupported(width, height, 1);

export const getReducedClipboardSize = (
  content: ExportContentSize,
  scale: number,
) => {
  // Prefer 1× if it fits. Otherwise search using the encoder's rounded
  // dimensions so even very wide drawings stay within both limits.
  let low = 0;
  let high = Math.min(1, scale);
  if (!fitsPngClipboard(getExportSize(content, high))) {
    for (let i = 0; i < 40; i++) {
      const mid = (low + high) / 2;
      if (fitsPngClipboard(getExportSize(content, mid))) {
        low = mid;
      } else {
        high = mid;
      }
    }
    high = low;
  }
  return high > 0 ? { scale: high, ...getExportSize(content, high) } : null;
};

// ---------------------------------------------------------------------------
// exportToBlob
// ---------------------------------------------------------------------------

export { MIME_TYPES };

type ExportToPngConfig = ExportSceneConfig & {
  /** Allow a confirmed large drawing to exceed the unscaled area guard.
   * The encoder's absolute pixel and edge limits still apply. */
  allowLargeScene?: boolean;
  /**
   * Fraction of rows encoded (0–1) for tiled PNGs. The browser's native
   * encoder has no progress events. Metadata and saving happen afterwards.
   */
  onProgress?: (fraction: number) => void;
  /**
   * Embeds the scene into the PNG metadata, so that it can be imported back
   * into Excalidraw.
   */
  embedScene?: boolean;
};

type ExportToJpegConfig = ExportSceneConfig & {
  /**
   * Encoding quality between 0 and 1.
   *
   * @default 0.92
   */
  quality?: number;
};

const exportToBlob = async (
  opts: { data: ExportSceneData } & (
    | { type: "png"; config?: ExportToPngConfig }
    | { type: "jpeg"; config?: ExportToJpegConfig }
  ),
  destination?: "clipboard",
): Promise<Blob> => {
  const { data } = opts;
  let config: ExportSceneConfig | undefined = opts.config;

  // JPEG has no alpha channel (transparent pixels would turn black)
  if (opts.type === "jpeg" && config?.canvasBackgroundColor === false) {
    console.warn(
      `"canvasBackgroundColor: false" is not supported for JPEG, using the default background`,
    );
    config = { ...config, canvasBackgroundColor: undefined };
  }

  const prepared = await prepareCanvasExport({ data, config });
  if (opts.type === "jpeg") {
    return canvasToBlob(
      renderExportCanvas(prepared),
      MIME_TYPES.jpg,
      opts.config?.quality || 0.92,
    );
  }

  if (destination === "clipboard" && !fitsPngClipboard(prepared)) {
    throw new CanvasError(
      `PNG exceeds the ${
        MAX_CLIPBOARD_PIXELS / 1_000_000
      } megapixel clipboard limit.`,
      "CLIPBOARD_IMAGE_TOO_BIG",
    );
  }
  const blob = await exportToPng(prepared, opts.config);
  if (opts.config?.embedScene) {
    return encodePngMetadata({
      blob,
      metadata: serializeAsJSON(
        // Keep the original ids and exclude synthetic elements like frame labels.
        restoreElements(data.elements, null),
        data.appState ?? {},
        data.files || {},
        "local",
      ),
    });
  }
  return blob;
};

// ---------------------------------------------------------------------------
// exportScene
// ---------------------------------------------------------------------------

export type ExportSceneOptions = { data: ExportSceneData } & (
  | { type: "canvas"; config?: ExportSceneConfig }
  | { type: "png"; config?: ExportToPngConfig }
  | { type: "jpeg"; config?: ExportToJpegConfig }
  | { type: "svg"; config?: ExportToSvgConfig }
);

/**
 * Exports the scene to a canvas, a PNG or JPEG blob, or an SVG element.
 * For large drawings, request `type: "png"` directly. It renders in tiles
 * when needed. Canvas and JPEG outputs require a full-size canvas.
 */
export function exportScene(
  opts: Extract<ExportSceneOptions, { type: "canvas" }>,
): Promise<HTMLCanvasElement>;
export function exportScene(
  opts: Extract<ExportSceneOptions, { type: "png" | "jpeg" }>,
): Promise<Blob>;
export function exportScene(
  opts: Extract<ExportSceneOptions, { type: "svg" }>,
): Promise<SVGSVGElement>;
export function exportScene(
  opts: ExportSceneOptions,
): Promise<HTMLCanvasElement | Blob | SVGSVGElement>;
export function exportScene(
  opts: ExportSceneOptions,
): Promise<HTMLCanvasElement | Blob | SVGSVGElement> {
  switch (opts.type) {
    case "canvas":
      return prepareCanvasExport(opts).then(renderExportCanvas);
    case "png":
    case "jpeg":
      return exportToBlob(opts);
    case "svg":
      return exportToSvg(opts);
  }
}

// ---------------------------------------------------------------------------
// serializeSvg
// ---------------------------------------------------------------------------

/**
 * The SVG as markup, for anything which leaves the page (a file, the
 * clipboard).
 *
 * `outerHTML` is *HTML* serialization, which writes a non-breaking space as
 * `&nbsp;` - an entity XML doesn't define, so the result fails to parse
 * everywhere but inside an HTML document. It's the only such entity: the
 * others it writes (`&amp;`, `&lt;`, `&gt;`, `&quot;`) are XML's own, and a
 * literal "&nbsp;" in the text comes out as `&amp;nbsp;`, so replacing it is
 * exact.
 *
 * Not `XMLSerializer`, as engines disagree on our `xmlns` attribute - jsdom
 * declares the namespace twice, which is no more parseable.
 */
export const serializeSvg = (svg: SVGSVGElement): string =>
  svg.outerHTML.replace(/&nbsp;/g, "&#160;");

// ---------------------------------------------------------------------------
// exportToClipboard
// ---------------------------------------------------------------------------

export const exportToClipboard = async (
  opts: { data: ExportSceneData } & (
    | { type: "png"; config?: ExportToPngConfig }
    | { type: "svg"; config?: ExportToSvgConfig }
    | { type: "json"; config?: never }
  ),
) => {
  if (opts.type === "svg") {
    const svg = await exportScene(opts);
    await copyTextToSystemClipboard(serializeSvg(svg));
  } else if (opts.type === "png") {
    await copyBlobToClipboardAsPng(exportToBlob(opts, "clipboard"));
  } else if (opts.type === "json") {
    await copyToClipboard(
      getNonDeletedElements(restoreElements(opts.data.elements, null)),
      opts.data.files ?? null,
    );
  } else {
    throw new Error("Invalid export type");
  }
};
