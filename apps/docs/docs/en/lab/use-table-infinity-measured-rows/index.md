---
title: useTableInfinityMeasuredRows
---

# useTableInfinityMeasuredRows

Opt-in measured rows for [useTableInfinityVirtualization](/en/lab/use-table-infinity-virtualization): each row takes the height its cell in one column renders at. Only pages that import this hook load the measuring code. See "Measured" in the useTableInfinityVirtualization example.

## Import

```ts
import { useTableInfinityMeasuredRows } from '@astryx-vue/lab'
```

## Usage

```ts
const measuredRows = useTableInfinityMeasuredRows({ columnIndex: 0 })
const infinity = useTableInfinityVirtualization<Row>(() => ({
  // …the other options
  rowHeight: 32, // the estimate until a row is measured
  measuredRows: measuredRows.value,
}))
```

- Each mounted row renders a hidden, inert (`inert`, `aria-hidden`) copy of the measured cell, so the cell renders twice while its column is in the window, and a ResizeObserver on the copy gives the row its height.
- The measured column wraps and every other cell truncates text, so rows keep their height while columns scroll; taller non-text content still grows the row.
- A measured height below `minimumRowHeight` counts as that minimum. When rows grow or shrink, the first visible row keeps its offset, and a position at the end stays at the end.
- Measured heights are kept per data generation: a new `dataGeneration` or measured column starts over, and a new `sizeGeneration` keeps them. Each trim keeps the mounted rows plus at most 512 others.
- Without ResizeObserver, rows keep the `rowHeight` estimate.

## Options

| Name | Type | Description |
| --- | --- | --- |
| `columnIndex` | `number` | The zero-based column whose cell sets each row's height. It must be below the `columnCount` you pass to useTableInfinityVirtualization. |

## Returns

| Name | Type | Description |
| --- | --- | --- |
| `measuredRows` | `ComputedRef<TableInfinityMeasuredRows>` | Pass its `.value` as `measuredRows` to useTableInfinityVirtualization; leave `measuredRows` out to stop measuring, which removes the written row heights. |

## Best practices

- Keep the measured cell free of side effects, and keep other cells to one line.
