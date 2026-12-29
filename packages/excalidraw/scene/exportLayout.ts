import { DEFAULT_EXPORT_PADDING } from "@excalidraw/common";

// Default minimum export size in pixels
const DEFAULT_SMALLEST_EXPORT_SIZE = 20;

/**
 * Padding is taken from the target size when fitting into one: keep at least
 * `DEFAULT_SMALLEST_EXPORT_SIZE` of each target dimension for the content.
 */
const clampPadding = (padding: number, targets: readonly number[]) =>
  Math.max(
    0,
    Math.min(
      padding,
      ...targets.map((target) => (target - DEFAULT_SMALLEST_EXPORT_SIZE) / 2),
    ),
  );

export type ExportSizeOptions = {
  /**
   * Makes sure the canvas content fits into a frame of width/height no larger
   * than this value, while maintaining the aspect ratio.
   *
   * Final dimensions can get smaller/larger if used in conjunction with
   * `scale`.
   *
   * Can't be combined with `width`/`height`, `widthOrHeight`, or the
   * positioning options (`fit`, `position`, `x`, `y`, `origin`).
   */
  maxWidthOrHeight?: number;
  /**
   * Scale the canvas content to be exactly this many pixels wide/tall,
   * maintaining the aspect ratio. An empty scene has nothing to scale and gets
   * only its padding.
   *
   * Final dimensions can get smaller/larger if used in conjunction with
   * `scale`.
   *
   * Can't be combined with `width`/`height`, `maxWidthOrHeight`, or the
   * positioning options (`fit`, `position`, `x`, `y`, `origin`).
   */
  widthOrHeight?: number;
  /**
   * Width of the frame. Supply `x` or `y` if you want to offset the canvas
   * content.
   *
   * If `width` omitted but `height` supplied, `width` is calculated from the
   * content's aspect ratio when `fit` is `contain` (the default), or is the
   * content bounding box width when `fit` is `none`.
   *
   * Defaults to the content bounding box width when both `width` and `height`
   * are omitted.
   *
   * Can't be combined with `maxWidthOrHeight` or `widthOrHeight`.
   */
  width?: number;
  /**
   * Height of the frame.
   *
   * If `height` omitted but `width` supplied, `height` is calculated from the
   * content's aspect ratio when `fit` is `contain` (the default), or is the
   * content bounding box height when `fit` is `none`.
   *
   * Defaults to the content bounding box height when both `width` and `height`
   * are omitted.
   *
   * Can't be combined with `maxWidthOrHeight` or `widthOrHeight`.
   */
  height?: number;
  // -------------------------------------------------------------------------
  /**
   * Left edge of the exported region (`padding` is added around it). By
   * default the coordinate is relative to the canvas. You can switch to
   * content coordinates by setting `origin` to `content`.
   *
   * Defaults to the `x` position of the content bounding box.
   *
   * Can't be combined with `maxWidthOrHeight` or `widthOrHeight`, and is
   * ignored with `fit: "contain"`, so setting `x` or `y` makes `fit` default
   * to `none` (cropping the region).
   */
  x?: number;
  /**
   * Top edge of the exported region (`padding` is added around it). By
   * default the coordinate is relative to the canvas. You can switch to
   * content coordinates by setting `origin` to `content`.
   *
   * Defaults to the `y` position of the content bounding box.
   *
   * Can't be combined with `maxWidthOrHeight` or `widthOrHeight`, and is
   * ignored with `fit: "contain"`, so setting `x` or `y` makes `fit` default
   * to `none` (cropping the region).
   */
  y?: number;
  /**
   * Indicates the coordinate system of the `x` and `y` values.
   *
   * - `canvas` - `x` and `y` are relative to the canvas [0, 0] position.
   * - `content` - `x` and `y` are relative to the content bounding box.
   *
   * Can't be combined with `maxWidthOrHeight` or `widthOrHeight`.
   *
   * @default "canvas"
   */
  origin?: "canvas" | "content";
  /**
   * How the content should be scaled into the `width`/`height` frame.
   *
   * Behavior aligns with the `object-fit` CSS property.
   *
   * - `none`    - no scaling.
   * - `contain` - scale to fit the frame. Includes `padding`.
   *
   * Can't be combined with `maxWidthOrHeight` or `widthOrHeight`.
   *
   * @default "contain" if `width` or `height` is set (and `x`/`y` aren't),
   * otherwise "none"
   */
  fit?: "none" | "contain";
  /**
   * When either `x` or `y` are not specified, indicates how the canvas should
   * be aligned on the respective axis.
   *
   * - `topLeft` - canvas aligned to top left.
   * - `center`  - canvas is centered on the axis which is not specified
   *               (or both).
   *
   * Can't be combined with `maxWidthOrHeight` or `widthOrHeight`.
   *
   * @default "center"
   */
  position?: "center" | "topLeft";
};

type ExportSizeOption<K extends keyof ExportSizeOptions> = Pick<
  ExportSizeOptions,
  K
> & {
  // remapping over `keyof` (rather than `Exclude<keyof …>`) keeps the
  // properties' JSDoc in editor hovers & completions
  [P in keyof ExportSizeOptions as P extends K ? never : P]?: never;
};

/**
 * The ways to size the export — only one can be used. The positioning options
 * (`fit`, `position`, `x`, `y`, `origin`) belong to `width`/`height` (or no
 * size option).
 */
export type ExportSizeConfig =
  | ExportSizeOption<
      "width" | "height" | "fit" | "position" | "x" | "y" | "origin"
    >
  | ExportSizeOption<"maxWidthOrHeight">
  | ExportSizeOption<"widthOrHeight">;

export type ExportLayoutOptions = ExportSizeOptions & {
  padding?: number;
  scale?: number | ((width: number, height: number) => number);
};

/** x, y, width and height of the content, in scene units. */
type ContentBounds = readonly [
  x: number,
  y: number,
  width: number,
  height: number,
];

/** Output size of one axis at `scale`, with the padding on both sides. */
export const getPaddedSize = (size: number, padding: number, scale: number) =>
  size * scale + padding * 2 * scale;

/**
 * Rounds a canvas dimension. Assigning a fractional one to a canvas truncates
 * it (e.g. 28.999999999999996 loses a pixel), and an empty one can't be encoded.
 */
export const toCanvasSize = (size: number) => Math.max(1, Math.round(size));

/**
 * Non-positive limits are treated as unset (matches the previous API behavior
 * where `maxWidthOrHeight: 0` was ignored), otherwise they'd result in
 * degenerate (zero/negative) canvas dimensions.
 */
const getLimit = (limit: number | undefined) =>
  limit != null && limit <= 0 ? undefined : limit;

/** Fills in the defaults and drops the options which others override. */
const normalizeOptions = (options: ExportLayoutOptions) => {
  const { width, height } = options;
  let { x, y } = options;

  const exactLimit = getLimit(options.widthOrHeight);
  let maxLimit = getLimit(options.maxWidthOrHeight);
  const hasLimit = exactLimit != null || maxLimit != null;

  // an explicit `x`/`y` region is cropped rather than scaled by default
  const fit =
    options.fit ??
    (x == null && y == null && (width != null || height != null || hasLimit)
      ? "contain"
      : "none");

  if (maxLimit != null && exactLimit != null) {
    if (!import.meta.env.PROD) {
      console.warn("`maxWidthOrHeight` is ignored when `widthOrHeight` is set");
    }
    maxLimit = undefined;
  }

  if ((x != null || y != null) && (fit === "contain" || hasLimit)) {
    if (!import.meta.env.PROD) {
      console.warn(
        '`x`/`y` are ignored when the content is scaled to fit (`fit: "contain"`, `maxWidthOrHeight`, or `widthOrHeight`)',
      );
    }
    x = undefined;
    y = undefined;
  }

  return {
    width,
    height,
    x,
    y,
    fit,
    exactLimit,
    maxLimit,
    padding: options.padding ?? DEFAULT_EXPORT_PADDING,
    origin: options.origin ?? "canvas",
    position: options.position ?? "center",
    scale: options.scale ?? 1,
  };
};

/**
 * Computes the region an export covers and its output size. Pure arithmetic:
 * measure the content (and load its fonts) first.
 */
export const getExportLayout = ({
  bounds,
  options,
}: {
  bounds: ContentBounds;
  options: ExportLayoutOptions;
}) => {
  const [contentX, contentY, contentWidth, contentHeight] = bounds;
  const { exactLimit, maxLimit, ...cfg } = normalizeOptions(options);
  const limit = exactLimit ?? maxLimit;

  // 1. the frame the content goes into
  // ---------------------------------------------------------------------------

  let frameWidth = cfg.width ?? contentWidth;
  let frameHeight = cfg.height ?? contentHeight;

  // clamp against the target being fitted into (not the content: a flat
  // content axis mustn't zero the padding), before deriving from it
  let { padding } = cfg;
  if (limit != null) {
    padding = clampPadding(padding, [limit]);
  } else if (cfg.fit === "contain") {
    padding = clampPadding(
      padding,
      cfg.width != null || cfg.height != null
        ? [cfg.width, cfg.height].filter((size): size is number => size != null)
        : [frameWidth, frameHeight],
    );
  }

  // with `contain`, derive a missing `width`/`height` from the content's
  // aspect ratio (keeping the padding the same on all sides). Content of zero
  // extent on the supplied axis (a straight line, an empty scene) has no ratio
  // to scale by, so the other side keeps the content's size.
  if (cfg.fit === "contain") {
    if (cfg.width != null && cfg.height == null) {
      frameHeight =
        (contentWidth > 0
          ? ((cfg.width - padding * 2) * contentHeight) / contentWidth
          : contentHeight) +
        padding * 2;
    } else if (cfg.height != null && cfg.width == null) {
      frameWidth =
        (contentHeight > 0
          ? ((cfg.height - padding * 2) * contentWidth) / contentHeight
          : contentWidth) +
        padding * 2;
    }
  }

  // 2. the scale which fits the content into the frame, and the frame's size
  //    without the padding at that scale
  // ---------------------------------------------------------------------------

  let fitScale = 1;
  let innerWidth = frameWidth;
  let innerHeight = frameHeight;

  if (limit != null) {
    const target = limit - padding * 2;
    const longestSide = Math.max(frameWidth, frameHeight);
    // `widthOrHeight` scales both up and down, `maxWidthOrHeight` only down
    // (e.g. target: 50px, actual: 70x100px => scale: 0.5). Content without a
    // size (an empty scene) can't be scaled to one.
    if (longestSide > 0 && (exactLimit != null || target < longestSide)) {
      fitScale = target / longestSide;
    }
    innerWidth = frameWidth * fitScale;
    innerHeight = frameHeight * fitScale;
  } else if (cfg.fit === "contain") {
    innerWidth = frameWidth - padding * 2;
    innerHeight = frameHeight - padding * 2;

    // a content axis of zero extent, e.g. a horizontal line's height, doesn't
    // constrain the scale
    fitScale = Math.min(
      contentWidth > 0 ? innerWidth / contentWidth : Infinity,
      contentHeight > 0 ? innerHeight / contentHeight : Infinity,
    );
    if (!Number.isFinite(fitScale)) {
      fitScale = 1;
    }
  }

  // 3. the position of the frame in the scene
  // ---------------------------------------------------------------------------

  // Center the content in the frame, only on the axes not pinned by `x`/`y`,
  // so that a region gets padding on all sides. The frame's size is divided
  // by the scale to get scene units.
  const centered = cfg.position === "center";
  const unpinnedX = centered
    ? contentX - (innerWidth / fitScale / 2 - contentWidth / 2)
    : contentX;
  const unpinnedY = centered
    ? contentY - (innerHeight / fitScale / 2 - contentHeight / 2)
    : contentY;

  // supplied "content" coordinates are relative to the content's corner
  const [originX, originY] =
    cfg.origin === "content" ? [contentX, contentY] : [0, 0];

  // 4. the output size
  // ---------------------------------------------------------------------------

  // a `scale` function sizes the export by its dimensions at scale 1
  const scale =
    typeof cfg.scale === "function"
      ? cfg.scale(innerWidth + padding * 2, innerHeight + padding * 2)
      : cfg.scale;

  return {
    x: cfg.x != null ? cfg.x + originX : unpinnedX,
    y: cfg.y != null ? cfg.y + originY : unpinnedY,
    contentWidth: innerWidth * scale,
    contentHeight: innerHeight * scale,
    exportWidth: getPaddedSize(innerWidth, padding, scale),
    exportHeight: getPaddedSize(innerHeight, padding, scale),
    exportScale: fitScale * scale,
    // in scene units, so that the padding in the output is as supplied (only
    // `scale` scales it)
    normalizedPadding: padding / fitScale,
  };
};
