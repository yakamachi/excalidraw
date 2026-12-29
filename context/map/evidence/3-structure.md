# Evidence: structure

## Graph sources

TypeScript/TSX: import extraction with the TypeScript parser, `@excalidraw/*` barrels resolved to the declaring file. 593 files, 3,982 edges, 3,123 runtime. Confidence: medium. Tests excluded.

## Capability graph

All 15 code capabilities sit in one cycle. The cut follows product features while the code is layered by package, so this says little about design quality.

| Node                |  Ca |  Ce | Instability |
| ------------------- | --: | --: | ----------: |
| shape-editing       |  14 |  13 |        0.48 |
| editor-core         |  13 |  13 |         0.5 |
| editor-ui           |  13 |  12 |        0.48 |
| canvas-rendering    |  11 |  10 |        0.48 |
| text-fonts          |  12 |   9 |        0.43 |
| files-persistence   |   9 |  11 |        0.55 |
| image-export        |   9 |  11 |        0.55 |
| arrows-connectors   |  10 |   8 |        0.44 |
| undo-history        |  11 |   7 |        0.39 |
| app-shell           |   3 |  14 |        0.82 |
| shared-foundations  |  14 |   3 |        0.18 |
| collaboration       |   7 |   9 |        0.56 |
| embeds-links-frames |   8 |   7 |        0.47 |
| ai-diagrams-charts  |   4 |   8 |        0.67 |
| library             |   4 |   7 |        0.64 |

## Cycles and boundaries

```text
2-file runtime loops:
  packages/element/src/binding.ts <-> packages/element/src/collision.ts
  packages/element/src/binding.ts <-> packages/element/src/linearElementEditor.ts
  packages/element/src/binding.ts <-> packages/element/src/elbowArrow.ts
  packages/element/src/binding.ts <-> packages/element/src/utils.ts
  packages/element/src/bounds.ts <-> packages/element/src/shape.ts
  packages/element/src/bounds.ts <-> packages/element/src/linearElementEditor.ts
  packages/element/src/bounds.ts <-> packages/element/src/utils.ts
  packages/element/src/bounds.ts <-> packages/element/src/collision.ts
  packages/element/src/bounds.ts <-> packages/element/src/frame.ts
  packages/element/src/collision.ts <-> packages/element/src/utils.ts
  packages/element/src/collision.ts <-> packages/element/src/shape.ts
  packages/element/src/linearElementEditor.ts <-> packages/element/src/utils.ts
  packages/element/src/linearElementEditor.ts <-> packages/element/src/textElement.ts
  packages/element/src/shape.ts <-> packages/element/src/utils.ts
  packages/element/src/stickyNote.ts <-> packages/element/src/textElement.ts
cycles 15: packages/element/src/fractionalIndex.ts packages/element/src/viewport.ts packages/element/src/selection.ts packages/element/src/frame.ts packages/element/src/stickyNote.ts packages/element/src/elbowArrow.ts packages/element/src/mutateElement.ts packages/element/src/distance.ts packages/element/src/binding.ts packages/element/src/linearElementEditor.ts packages/element/src/textElement.ts packages/element/src/collision.ts packages/element/src/utils.ts packages/element/src/shape.ts packages/element/src/bounds.ts
cross-capability file edges into/out of image-export:
  image-export -> shared-foundations 27
  image-export -> editor-ui 25
  image-export -> shape-editing 23
  image-export -> files-persistence 15
  image-export -> canvas-rendering 10
  image-export -> text-fonts 8
  files-persistence -> image-export 7
  image-export -> editor-core 5
  editor-ui -> image-export 4
  image-export -> embeds-links-frames 4
  ai-diagrams-charts -> image-export 3
  editor-core -> image-export 2
  library -> image-export 2
  text-fonts -> image-export 2
  app-shell -> image-export 1
  collaboration -> image-export 1
  shape-editing -> image-export 1
  image-export -> undo-history 1
  image-export -> collaboration 1
  image-export -> arrows-connectors 1
upward edges packages/{common,math,element,history} -> packages/excalidraw|app: none
packages/excalidraw -> excalidraw-app: 0 | foundations -> element: none
```

## Centres

Highest runtime fan-in: `common/src/utils.ts` 163, `common/src/constants.ts` 147, `excalidraw/i18n.ts` 122, `components/icons.tsx` 117, `element/src/typeChecks.ts` 112.

## Test risks

Export code draws to canvas and loads fonts; jsdom needs canvas mocks (`inference`).

## Mechanical signals

859 type-only edges excluded. `i18n.ts` and `icons.tsx` are registries.

## Unknowns

- npm consumers of `@excalidraw/excalidraw` are external.
- Runtime wiring through the action registry and Jotai atoms is not in the graph.
