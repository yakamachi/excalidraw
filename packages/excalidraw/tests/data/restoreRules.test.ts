import { vi } from "vitest";

import { DEFAULT_ELEMENT_PROPS, ROUNDNESS } from "@excalidraw/common";

import type { ExcalidrawElement } from "@excalidraw/element/types";

import { restoreElements } from "../../data/restore";

/**
 * Each test here protects one rule of the restore step and is named after it.
 *
 * Pass the names with `%s`: vitest shortens long values of `$name`.
 */

/** element as it may come from a file, i.e. of any shape */
type SavedElement = Record<string, unknown>;

type Rule = [
  rule: string,
  saved: SavedElement,
  expected: SavedElement,
  opts?: Parameters<typeof restoreElements>[2],
];

const saved = (type: string, props: SavedElement = {}): SavedElement => ({
  id: "id",
  type,
  index: "a0",
  version: 1,
  versionNonce: 1,
  updated: 1,
  x: 0,
  y: 0,
  width: 300,
  height: 300,
  ...props,
});

const without = (element: SavedElement, key: string) => {
  const { [key]: _, ...rest } = element;
  return rest;
};

const restoreOne = (
  element: SavedElement,
  opts?: Parameters<typeof restoreElements>[2],
) => {
  const restored = restoreElements(
    [element as unknown as ExcalidrawElement],
    null,
    opts,
  );
  expect(restored).toHaveLength(1);
  return restored[0];
};

const checkRule = (...[, element, expected, opts]: Rule) => {
  expect(restoreOne(element, opts)).toMatchObject(expected);
};

describe("rules for every element", () => {
  it.each<Rule>([
    [
      "a missing isDeleted becomes false",
      saved("rectangle"),
      { isDeleted: false },
    ],
    [
      "a missing id gets a new one",
      without(saved("rectangle"), "id"),
      { id: expect.stringMatching(/.+/) },
    ],
    ["opacity 0 is kept", saved("rectangle", { opacity: 0 }), { opacity: 0 }],
    ["a missing angle becomes 0", saved("rectangle"), { angle: 0 }],
    [
      "a missing stroke width gets the default",
      saved("rectangle"),
      { strokeWidth: DEFAULT_ELEMENT_PROPS.strokeWidth },
    ],
    [
      "roughness 0 is kept",
      saved("rectangle", { roughness: 0 }),
      { roughness: 0 },
    ],
    [
      "a negative size is turned into a positive one",
      saved("rectangle", { x: 10, y: 20, width: -50, height: -30 }),
      { x: -40, y: -10, width: 50, height: 30 },
    ],
    [
      "a removed invisible element gets a higher version",
      saved("rectangle", { width: 0, height: 0, version: 5 }),
      { isDeleted: true, version: 6 },
      { deleteInvisibleElements: true },
    ],
  ])("%s", checkRule);
});

describe("rules for fields of old formats", () => {
  it.each<Rule>([
    [
      "the old boundElementIds become bound elements",
      saved("rectangle", { boundElementIds: ["arrow1", "arrow2"] }),
      {
        boundElements: [
          { type: "arrow", id: "arrow1" },
          { type: "arrow", id: "arrow2" },
        ],
      },
    ],
    [
      "the old round strokeSharpness becomes roundness",
      saved("rectangle", { strokeSharpness: "round" }),
      { roundness: { type: ROUNDNESS.LEGACY } },
    ],
  ])("%s", checkRule);

  it.each([
    [
      "the old strokeSharpness field is removed",
      "strokeSharpness",
      saved("rectangle", { strokeSharpness: "sharp" }),
    ],
    [
      "the old boundElementIds field is removed",
      "boundElementIds",
      saved("rectangle", { boundElementIds: ["arrow1"] }),
    ],
    [
      "the old rawText field is removed",
      "rawText",
      saved("text", { text: "hello", rawText: "hello" }),
    ],
  ])("%s", (_rule, field, element) => {
    expect(restoreOne(element)).not.toHaveProperty(field);
  });
});

describe("rules for text", () => {
  it.each<Rule>([
    [
      "a missing autoResize becomes true",
      saved("text", { text: "hello" }),
      { autoResize: true },
    ],
    [
      "a label position is kept between 0 and 1",
      saved("text", { text: "hello", labelPosition: 1.5 }),
      { labelPosition: 1 },
    ],
    [
      "a label position is kept between 0 and 1 (lower end)",
      saved("text", { text: "hello", labelPosition: -0.5 }),
      { labelPosition: 0 },
    ],
    [
      "a missing originalText is filled from text",
      saved("text", { text: "hello" }),
      { text: "hello", originalText: "hello" },
    ],
    [
      "an existing originalText is kept",
      saved("text", { text: "hello\nworld", originalText: "hello world" }),
      { text: "hello\nworld", originalText: "hello world" },
    ],
    [
      "a missing text alignment gets the default",
      saved("text", { text: "hello" }),
      { textAlign: "left" },
    ],
  ])("%s", checkRule);

  it.todo(
    "a text saved with the old font field keeps a font changed after it was opened",
  );
});

describe("rules for pen strokes", () => {
  it.each<Rule>([
    [
      "an invalid pen pressure becomes 0.5",
      saved("freedraw", {
        points: [
          [0, 0],
          [10, 10],
          [20, 20],
        ],
        pressures: [0.2, "broken", null],
      }),
      { pressures: [0.2, 0.5, 0.5] },
    ],
    [
      "a pen stroke without points becomes an empty stroke",
      saved("freedraw"),
      { type: "freedraw", points: [], pressures: [] },
    ],
  ])("%s", checkRule);
});

describe("rules for lines", () => {
  it.each<Rule>([
    [
      "a line never has arrow links",
      saved("line", {
        points: [
          [0, 0],
          [100, 100],
        ],
        startBinding: { elementId: "a", mode: "orbit", fixedPoint: [0, 1] },
        endBinding: { elementId: "b", mode: "orbit", fixedPoint: [0, 1] },
      }),
      { startBinding: null, endBinding: null },
    ],
    [
      "a closed line keeps its polygon setting",
      saved("line", {
        points: [
          [0, 0],
          [100, 0],
          [100, 100],
          [0, 0],
        ],
        polygon: true,
      }),
      { polygon: true },
    ],
  ])("%s", checkRule);

  it("a line that is only too tall is also removed", () => {
    // the removal is reported
    const consoleError = vi
      .spyOn(console, "error")
      .mockImplementation(() => {});
    try {
      expect(
        restoreOne(
          saved("line", {
            points: [
              [0, 0],
              [100, 75_001],
            ],
          }),
        ),
      ).toMatchObject({ isDeleted: true, width: 100, height: 100 });
      expect(consoleError).toHaveBeenCalledTimes(1);
    } finally {
      consoleError.mockRestore();
    }
  });
});

describe("rules for images", () => {
  const crop = {
    x: 1,
    y: 2,
    width: 30,
    height: 40,
    naturalWidth: 100,
    naturalHeight: 200,
  };

  it.each<Rule>([
    [
      "a missing image status becomes pending",
      saved("image", { fileId: "file" }),
      { status: "pending" },
    ],
    [
      "a missing image scale becomes [1, 1]",
      saved("image", { fileId: "file" }),
      { scale: [1, 1] },
    ],
    [
      "an image keeps its crop",
      saved("image", { fileId: "file", crop }),
      { crop },
    ],
  ])("%s", checkRule);
});

describe("rules for ellipses, sticky notes and frames", () => {
  it.each<Rule>([
    [
      "an invalid ellipse arc is cleaned up",
      saved("ellipse", { arc: { start: "broken", sweep: 1 } }),
      { arc: null },
    ],
    [
      // the version shows whether the note had to be corrected afterwards
      "a valid sticky note without base height uses its height and keeps its version",
      saved("stickynote", {
        height: 300,
        version: 1,
        backgroundColor: "#ffec99",
      }),
      { height: 300, baseHeight: 300, version: 1 },
    ],
    [
      "the old sticky note maxHeight becomes base height",
      saved("stickynote", { height: 300, maxHeight: 250 }),
      { height: 300, baseHeight: 250 },
    ],
    [
      "a frame keeps its name",
      saved("frame", { name: "My frame" }),
      { name: "My frame" },
    ],
  ])("%s", checkRule);
});
