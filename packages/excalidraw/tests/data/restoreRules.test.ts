import { vi } from "vitest";

import {
  arrayToMap,
  DEFAULT_ELEMENT_PROPS,
  DEFAULT_ELEMENT_STROKE_WIDTH_KEY,
  ROUNDNESS,
} from "@excalidraw/common";

import type {
  ExcalidrawArrowElement,
  ExcalidrawElement,
} from "@excalidraw/element/types";

import {
  restoreAppState,
  restoreElements,
  restoreLibraryItems,
} from "../../data/restore";

import type { ImportedDataState } from "../../data/types";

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

  it("a removed invisible element gets a higher version than its local copy", () => {
    const element = saved("rectangle", { width: 0, height: 0, version: 5 });
    expect(
      restoreElements(
        [element] as unknown as ExcalidrawElement[],
        [{ ...element, version: 8 }] as unknown as ExcalidrawElement[],
        { deleteInvisibleElements: true },
      ),
    ).toMatchObject([{ isDeleted: true, version: 9 }]);
  });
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
    [
      "a closed line keeps its polygon setting (not a polygon)",
      saved("line", {
        points: [
          [0, 0],
          [100, 0],
          [100, 100],
          [0, 0],
        ],
        polygon: false,
      }),
      { polygon: false },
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

/** repairs the links between elements too, and returns the element `id` */
const restoreLinked = (
  id: string,
  elements: SavedElement[],
  opts?: Parameters<typeof restoreElements>[2],
) => {
  const restored = restoreElements(
    elements as unknown as ExcalidrawElement[],
    null,
    { repairBindings: true, ...opts },
  );
  return arrayToMap(restored).get(id);
};

describe("rules for arrows", () => {
  const link = (props: SavedElement = {}) => ({
    elementId: "shape",
    mode: "orbit",
    fixedPoint: [0, 0.2],
    ...props,
  });
  const arrow = (props: SavedElement = {}) =>
    saved("arrow", {
      points: [
        [0, 0],
        [100, 100],
      ],
      ...props,
    });
  const elbowArrow = (props: SavedElement = {}) =>
    arrow({
      elbowed: true,
      points: [
        [0, 0],
        [0, 50],
        [100, 50],
        [100, 100],
      ],
      ...props,
    });

  it.each<Rule>([
    [
      "an elbow arrow link without a mode gets orbit",
      elbowArrow({ startBinding: without(link(), "mode") }),
      { startBinding: link({ mode: "orbit" }) },
    ],
    [
      // exactly 0.5 would make the arrow jump between two sides
      "an elbow arrow link point is normalized",
      elbowArrow({ startBinding: link({ fixedPoint: [0, 0.5] }) }),
      { startBinding: link({ fixedPoint: [0, 0.5001] }) },
    ],
    [
      "an arrow link without a target id is removed",
      arrow({ startBinding: without(link(), "elementId") }),
      { startBinding: null },
    ],
    [
      "an arrow link point is normalized",
      arrow({ startBinding: link({ fixedPoint: [0, 0.5] }) }),
      { startBinding: link({ fixedPoint: [0, 0.5001] }) },
    ],
    [
      "arrow points are shifted to start at 0,0",
      arrow({
        x: 5,
        y: 5,
        points: [
          [10, 20],
          [60, 80],
        ],
      }),
      {
        x: 15,
        y: 25,
        points: [
          [0, 0],
          [50, 60],
        ],
      },
    ],
    [
      "fixed segments need at least 4 points",
      elbowArrow({
        points: [
          [0, 0],
          [0, 100],
          [100, 100],
        ],
        fixedSegments: [{ index: 1, start: [0, 0], end: [0, 100] }],
      }),
      { fixedSegments: null },
    ],
    [
      "fixed segments need at least 4 points (kept with 4)",
      elbowArrow({
        fixedSegments: [{ index: 2, start: [0, 50], end: [100, 50] }],
      }),
      { fixedSegments: [{ index: 2, start: [0, 50], end: [100, 50] }] },
    ],
    [
      "an elbow arrow keeps startIsSpecial",
      elbowArrow({ startIsSpecial: true }),
      { startIsSpecial: true },
    ],
    [
      "an elbow arrow keeps endIsSpecial",
      elbowArrow({ endIsSpecial: true }),
      { endIsSpecial: true },
    ],
  ])("%s", checkRule);

  it.each([
    [
      "an arrow start link to an element that does not exist is removed",
      "startBinding",
      "endBinding",
    ],
    [
      "an arrow end link to an element that does not exist is removed",
      "endBinding",
      "startBinding",
    ],
  ])("%s", (_rule, missing, existing) => {
    expect(
      restoreLinked("arrow", [
        saved("rectangle", { id: "shape" }),
        arrow({
          id: "arrow",
          index: "a1",
          [missing]: link({ elementId: "missing" }),
          [existing]: link(),
        }),
      ]),
    ).toMatchObject({ [missing]: null, [existing]: link() });
  });

  describe("an arrow link in the old format is converted", () => {
    const shape = saved("rectangle", {
      id: "shape",
      width: 100,
      height: 100,
      // the link is converted before the shape gets its default values
      angle: 0,
      strokeWidth: 2,
    });
    const oldLink = { elementId: "shape", focus: 0, gap: 1 };
    const restoreArrow = (props: SavedElement) =>
      restoreLinked("arrow", [
        shape,
        arrow({ id: "arrow", index: "a1", y: 75, ...props }),
      ]) as ExcalidrawArrowElement;

    // inside the shape, 1/4 from its left and 3/4 from its top
    const expectInside = (binding: ExcalidrawArrowElement["startBinding"]) => {
      expect(binding).toMatchObject({ elementId: "shape", mode: "inside" });
      expect(binding?.fixedPoint[0]).toBeCloseTo(0.25);
      expect(binding?.fixedPoint[1]).toBeCloseTo(0.75);
    };

    it("when the arrow starts inside the shape", () => {
      const { startBinding } = restoreArrow({
        x: 25,
        points: [
          [0, 0],
          [300, 0],
        ],
        startBinding: oldLink,
      });
      expectInside(startBinding);
    });

    it("when the arrow ends inside the shape", () => {
      const { endBinding } = restoreArrow({
        x: 325,
        points: [
          [0, 0],
          [-300, 0],
        ],
        endBinding: oldLink,
      });
      expectInside(endBinding);
    });

    it("when the arrow starts outside the shape", () => {
      const { startBinding } = restoreArrow({
        x: 105,
        points: [
          [0, 0],
          [300, 0],
        ],
        startBinding: oldLink,
      });
      expect(startBinding).toMatchObject({ elementId: "shape", mode: "orbit" });
    });
  });

  it("an unlinked elbow arrow with invalid points is rebuilt", () => {
    expect(
      restoreLinked("arrow", [
        elbowArrow({
          id: "arrow",
          // diagonal, while an elbow arrow has only straight segments
          points: [
            [0, 0],
            [70, 100],
          ],
        }),
      ]),
    ).toMatchObject({
      points: [
        [0, 0],
        [0, 50],
        [70, 50],
        [70, 100],
      ],
    });
  });
});

describe("rules for labels and frames", () => {
  it("a label listed twice is kept once", () => {
    expect(
      restoreLinked("shape", [
        saved("rectangle", {
          id: "shape",
          boundElements: [
            { type: "text", id: "label" },
            { type: "text", id: "label" },
          ],
        }),
        saved("text", {
          id: "label",
          index: "a1",
          text: "hello",
          containerId: "shape",
        }),
      ])?.boundElements,
    ).toEqual([{ type: "text", id: "label" }]);
  });

  it("a label takes the angle of its container", () => {
    expect(
      restoreLinked("label", [
        saved("rectangle", {
          id: "shape",
          angle: 0.5,
          boundElements: [{ type: "text", id: "label" }],
        }),
        saved("text", {
          id: "label",
          index: "a1",
          text: "hello",
          angle: 0,
          containerId: "shape",
        }),
      ]),
    ).toMatchObject({ angle: 0.5 });
  });

  it("text size is measured again when asked", () => {
    const text = saved("text", {
      text: "hello\nworld",
      fontSize: 20,
      lineHeight: 1.25,
      height: 999,
    });
    expect(restoreLinked("id", [text])).toMatchObject({ height: 999 });
    // two lines of 20 * 1.25
    expect(
      restoreLinked("id", [text], { refreshDimensions: true }),
    ).toMatchObject({ height: 50 });
  });

  it("an element whose frame does not exist leaves the frame", () => {
    const elements = [
      saved("frame", { id: "frame" }),
      saved("rectangle", { id: "inside", index: "a1", frameId: "frame" }),
      saved("rectangle", { id: "lost", index: "a2", frameId: "missing" }),
    ];
    expect(restoreLinked("inside", elements)).toMatchObject({
      frameId: "frame",
    });
    expect(restoreLinked("lost", elements)).toMatchObject({ frameId: null });
  });
});

describe("rules for app settings", () => {
  const tool = {
    type: "rectangle",
    customType: null,
    locked: true,
    fromSelection: false,
    lastActiveTool: { type: "text", customType: null },
  };

  it.each<[rule: string, saved: SavedElement, expected: SavedElement]>([
    [
      "the tool lock is kept",
      { activeTool: tool },
      { activeTool: { type: "rectangle", locked: true } },
    ],
    [
      "the last active tool is cleared",
      { activeTool: tool },
      { activeTool: { type: "rectangle", lastActiveTool: null } },
    ],
    ["a saved grid size is kept", { gridSize: 35 }, { gridSize: 35 }],
    ["a saved grid step is kept", { gridStep: 7 }, { gridStep: 7 }],
    [
      "an open frame edit is cleared",
      { editingFrame: "frame" },
      { editingFrame: null },
    ],
    [
      "an unknown old stroke width gets the default",
      { currentItemStrokeWidth: 3.7, currentItemStrokeWidthKey: "bold" },
      { currentItemStrokeWidthKey: DEFAULT_ELEMENT_STROKE_WIDTH_KEY },
    ],
  ])("%s", (_rule, appState, expected) => {
    expect(
      restoreAppState(appState as ImportedDataState["appState"], null),
    ).toMatchObject(expected);
  });

  it.todo("the old isSidebarDocked setting keeps the sidebar docked");
});

describe("rules for library items", () => {
  const item = (props: SavedElement = {}) => ({
    id: "item",
    status: "published",
    created: 1,
    elements: [saved("rectangle")],
    ...props,
  });
  const restoreItems = (...items: SavedElement[]) =>
    restoreLibraryItems(
      items as unknown as ImportedDataState["libraryItems"],
      "unpublished",
    );

  it("a library item without id gets one", () => {
    expect(restoreItems(without(item(), "id"))).toMatchObject([
      { id: expect.stringMatching(/.+/) },
    ]);
  });

  it("a library item without status gets the default", () => {
    expect(restoreItems(without(item(), "status"), item())).toMatchObject([
      { status: "unpublished" },
      { status: "published" },
    ]);
  });

  it("a library item with nothing left is dropped", () => {
    expect(
      restoreItems(
        item({
          id: "empty",
          elements: [saved("rectangle", { isDeleted: true })],
        }),
        item({ id: "full" }),
      ).map(({ id }) => id),
    ).toEqual(["full"]);
  });
});

describe("one drawing with everything", () => {
  const opts = {
    repairBindings: true,
    refreshDimensions: true,
    deleteInvisibleElements: true,
  };
  const label = (props: SavedElement) =>
    saved("text", {
      text: "hello",
      originalText: "hello",
      fontSize: 20,
      lineHeight: 1.25,
      height: 999,
      ...props,
    });

  const drawing = [
    saved("frame", { id: "frame", width: 900, height: 900 }),
    saved("rectangle", {
      id: "rotated",
      index: "a1",
      width: 200,
      height: 100,
      angle: 0.5,
      frameId: "frame",
      // the link to the text label is stored only on the label
      boundElements: [{ type: "arrow", id: "arrow" }],
    }),
    saved("arrow", {
      id: "arrow",
      index: "a2",
      x: 210,
      y: 50,
      points: [
        [0, 0],
        [180, 10],
      ],
      startBinding: {
        elementId: "rotated",
        mode: "orbit",
        fixedPoint: [1, 0.4],
      },
      endBinding: {
        elementId: "diamond",
        mode: "orbit",
        fixedPoint: [0, 0.4],
      },
    }),
    saved("diamond", {
      id: "diamond",
      index: "a3",
      x: 400,
      width: 150,
      height: 120,
      boundElements: [{ type: "arrow", id: "arrow" }],
    }),
    saved("stickynote", {
      id: "note",
      index: "a4",
      y: 300,
      width: 200,
      height: 200,
      // doesn't know its label yet, so the link has to be repaired before the
      // note and its label are fitted together
      boundElements: [],
    }),
    saved("ellipse", { id: "lost", index: "a5", frameId: "missing" }),
    label({ id: "noteLabel", index: "a6", containerId: "note" }),
    label({ id: "rotatedLabel", index: "a7", containerId: "rotated" }),
  ] as unknown as ExcalidrawElement[];

  it("is repaired in the right order", () => {
    const restored = restoreElements(drawing, null, opts);
    // labels directly follow their containers
    expect(restored.map(({ id }) => id)).toEqual([
      "frame",
      "rotated",
      "rotatedLabel",
      "arrow",
      "diamond",
      "note",
      "noteLabel",
      "lost",
    ]);
    const indices = restored.map(({ index }) => index);
    expect(indices).toEqual([...indices].sort());

    expect(Object.fromEntries(arrayToMap(restored))).toMatchObject({
      rotated: {
        frameId: "frame",
        boundElements: [
          { type: "arrow", id: "arrow" },
          { type: "text", id: "rotatedLabel" },
        ],
      },
      rotatedLabel: { containerId: "rotated", angle: 0.5, height: 25 },
      arrow: {
        startBinding: { elementId: "rotated", fixedPoint: [1, 0.4] },
        endBinding: { elementId: "diamond", fixedPoint: [0, 0.4] },
      },
      diamond: { boundElements: [{ type: "arrow", id: "arrow" }] },
      note: {
        height: 200,
        baseHeight: 200,
        boundElements: [{ type: "text", id: "noteLabel" }],
      },
      noteLabel: {
        containerId: "note",
        angle: 0,
        baseFontSize: 20,
        height: 25,
      },
      lost: { frameId: null },
    });
    expect(restored.some(({ isDeleted }) => isDeleted)).toBe(false);
  });

  it("stays the same when it is repaired again", () => {
    const once = restoreElements(drawing, null, opts);
    // copied, because the repair may change the elements it gets
    const before = structuredClone(once);
    // versions included: collaboration would send every raised one to others
    expect(restoreElements(once, null, opts)).toEqual(before);
  });
});
