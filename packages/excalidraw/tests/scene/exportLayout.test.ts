import { vi } from "vitest";

import * as staticSceneModule from "../../renderer/staticScene";
import { exportScene } from "../../scene/export";
import { getExportLayout } from "../../scene/exportLayout";
import { API } from "../helpers/api";

import type { ExportSceneConfig } from "../../scene/export";

const exportCanvas = async (
  config: ExportSceneConfig,
  { width = 200, height = 100 } = {},
) => {
  const renderSpy = vi.spyOn(staticSceneModule, "renderStaticScene");
  try {
    const canvas = await exportScene({
      type: "canvas",
      data: {
        elements: [
          API.createElement({ type: "rectangle", x: 50, y: 70, width, height }),
        ],
      },
      config,
    });
    const { appState, scale } = renderSpy.mock.calls[0][0];
    return {
      size: [canvas.width, canvas.height],
      scroll: [appState.scrollX, appState.scrollY],
      scale,
    };
  } finally {
    renderSpy.mockRestore();
  }
};

// The content is 200×100 at (50, 70), with the default padding of 10.
describe("export layout", () => {
  describe("widthOrHeight", () => {
    it("scales the longest side to the given size, padding included", async () => {
      const { size, scale } = await exportCanvas({ widthOrHeight: 300 });
      expect(size).toEqual([300, 160]);
      expect(scale).toBeCloseTo(1.4);
    });

    it("multiplies the result by `scale`", async () => {
      const { size, scale } = await exportCanvas({
        widthOrHeight: 300,
        scale: 2,
      });
      expect(size).toEqual([600, 320]);
      expect(scale).toBeCloseTo(2.8);
    });

    it("clamps the padding when the target is too small for it", async () => {
      const { size } = await exportCanvas({ widthOrHeight: 30 });
      // (30 - 20) / 2 = 5px of padding is left
      expect(size).toEqual([30, 20]);
    });

    it("wins over `maxWidthOrHeight`, with a warning", async () => {
      const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
      try {
        const { size } = await exportCanvas({
          widthOrHeight: 300,
          maxWidthOrHeight: 100,
          // the types forbid the combination, JS callers still can
        } as unknown as ExportSceneConfig);
        expect(size).toEqual([300, 160]);
        expect(warn).toHaveBeenCalledWith(
          "`maxWidthOrHeight` is ignored when `widthOrHeight` is set",
        );
      } finally {
        warn.mockRestore();
      }
    });
  });

  it.each([
    { maxWidthOrHeight: 0 },
    { maxWidthOrHeight: -5 },
    { widthOrHeight: 0 },
    { widthOrHeight: -5 },
  ])("ignores a non-positive limit: %o", async (config) => {
    expect(await exportCanvas(config)).toEqual(await exportCanvas({}));
  });

  it("fits the content and its padding into the content's own size with a bare `fit: contain`", async () => {
    const { size, scale } = await exportCanvas({ fit: "contain" });
    expect(size).toEqual([200, 100]);
    // the height is the tighter axis: (100 - 2 * 10) / 100
    expect(scale).toBeCloseTo(0.8);
  });

  it("offsets `x`/`y` by the content's corner with `origin: content`", async () => {
    const region = { width: 100, height: 50 };
    const fromContent = await exportCanvas({
      ...region,
      x: 10,
      y: 20,
      origin: "content",
    });
    expect(fromContent.size).toEqual([120, 70]);
    expect(fromContent.scroll).toEqual([-50, -80]);
    expect(fromContent).toEqual(
      await exportCanvas({ ...region, x: 60, y: 90, origin: "canvas" }),
    );
  });

  it("aligns the content in a larger frame per `position`", async () => {
    const frame = { width: 400, height: 400, fit: "none" } as const;
    const topLeft = await exportCanvas({ ...frame, position: "topLeft" });
    const center = await exportCanvas({ ...frame, position: "center" });

    expect(topLeft.size).toEqual([420, 420]);
    expect(center.size).toEqual([420, 420]);
    // only the padding is left of and above the content
    expect(topLeft.scroll).toEqual([-40, -60]);
    // plus half of the free space: (400 - 200) / 2 and (400 - 100) / 2
    expect(center.scroll).toEqual([60, 90]);
  });

  it("rounds canvas dimensions but not SVG ones", async () => {
    const content = { width: 33.3, height: 10.1 };
    const { size } = await exportCanvas({ scale: 1.5 }, content);
    expect(size).toEqual([80, 45]);

    const svg = await exportScene({
      type: "svg",
      data: {
        elements: [API.createElement({ type: "rectangle", ...content })],
      },
      config: { scale: 1.5, skipInliningFonts: true },
    });
    expect(Number(svg.getAttribute("width"))).toBeCloseTo(79.95);
    expect(Number(svg.getAttribute("height"))).toBeCloseTo(45.15);
  });

  it("computes the layout after the fonts have loaded", async () => {
    const order: string[] = [];
    await exportCanvas({
      environment: {
        loadFonts: async () => {
          await Promise.resolve();
          order.push("fonts");
        },
      },
      scale: () => {
        order.push("layout");
        return 1;
      },
    });
    expect(order).toEqual(["fonts", "layout"]);
  });
});

describe("getExportLayout", () => {
  const bounds = [50, 70, 200, 100] as const;

  it("adds the default padding around the content", () => {
    expect(getExportLayout({ bounds, options: {} })).toEqual({
      x: 50,
      y: 70,
      contentWidth: 200,
      contentHeight: 100,
      exportWidth: 220,
      exportHeight: 120,
      exportScale: 1,
      normalizedPadding: 10,
    });
  });

  it("keeps the padding constant in the output when scaling to fit", () => {
    const layout = getExportLayout({
      bounds,
      options: { maxWidthOrHeight: 120, padding: 10 },
    });
    expect(layout.exportScale).toBe(0.5);
    expect([layout.exportWidth, layout.exportHeight]).toEqual([120, 70]);
    // 20 scene units at half scale are 10px
    expect(layout.normalizedPadding).toBe(20);
  });

  it("keeps the scale at 1 when content without a size can't be fitted", () => {
    const layout = getExportLayout({
      bounds: [50, 70, 0, 0],
      options: { width: 100, height: 100 },
    });
    expect(layout.exportScale).toBe(1);
    expect([layout.exportWidth, layout.exportHeight]).toEqual([100, 100]);
  });

  it.each([{ widthOrHeight: 300 }, { maxWidthOrHeight: 300 }])(
    "keeps only the padding for content without a size: %o",
    (options) => {
      const layout = getExportLayout({ bounds: [0, 0, 0, 0], options });
      expect(layout.exportScale).toBe(1);
      expect([layout.exportWidth, layout.exportHeight]).toEqual([20, 20]);
    },
  );

  it("exports an empty scene with `widthOrHeight` to a usable canvas", async () => {
    const canvas = await exportScene({
      type: "canvas",
      data: { elements: [] },
      config: { widthOrHeight: 300 },
    });
    expect([canvas.width, canvas.height]).toEqual([20, 20]);
  });

  it("doesn't modify the options", () => {
    const options = Object.freeze({ widthOrHeight: 300, padding: 10 });
    expect(() => getExportLayout({ bounds, options })).not.toThrow();
    expect(options).toEqual({ widthOrHeight: 300, padding: 10 });
  });
});
