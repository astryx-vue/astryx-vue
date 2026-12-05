---
title: useTableInfinityVirtualization
---

# useTableInfinityVirtualization

Experimental two-axis scrolling for read-only tables that exceed browser layout limits, with fixed or per-item row and column sizes. `Table` still renders its native header and body, and only the cells near the viewport mount.

<script setup lang="ts">
import { labTableInfinity } from '../../../../components/lab-demos'
</script>

<ClientOnly><DemoExample :demo="labTableInfinity" description="One billion rows and one million columns. Switch between fixed sizes, sizes by index and rows measured from their note, and jump to the first, middle and last cell." locale="en" title="Two-axis infinity table" /></ClientOnly>

## Import

```ts
import { useTableInfinityVirtualization } from '@astryx-vue/lab'
```

## Usage

```vue
<script setup lang="ts">
const infinity = useTableInfinityVirtualization<Row>(() => ({
  rowCount: 1_000_000_000,
  columnCount: 1_000_000,
  rowHeight: 32,
  columnWidth: index => (index === 0 ? 240 : 128),
  viewportWidth: 552,
  viewportHeight: 320,
  headerHeight: 36,
  viewportLabel: 'Archive viewport',
  rowScrollbarLabel: 'Scroll rows',
  columnScrollbarLabel: 'Scroll columns',
  getRow: index => ({ id: index }),
  getColumn: index => ({ key: String(index), header: `Column ${index + 1}`, renderCell: row => `R${row.id + 1} C${index + 1}` }),
}))
</script>

<template>
  <Table v-bind="infinity.tableProps.value" id-key="id" label="Archive" />
</template>
```

- Wheel and trackpad input scroll nearby cells. Each scrollbar reaches the full range, follows the logical row or column rather than pixels, and supports the keyboard: Home, End, PageUp, PageDown and the arrow keys (one row or column per arrow). A track press jumps there, and a thumb drag moves by logical items.
- When a thumb drag jumps out of the mounted window, only the visible rows or columns on that axis mount; the overscan returns once the thumb rests for 100 ms and 3 frames, or on release. Wheel, keyboard, track presses and `scrollToCell` always mount the full window.
- Only mounted cells are exposed to assistive technology. The table carries `aria-rowcount` and `aria-colcount`, and each row and cell its `aria-rowindex` and `aria-colindex`.
- Leave `direction` unset to inherit the page direction, including later changes on an ancestor; pass `ltr` or `rtl` to override it.
- When sizes or counts change, the first visible row and column keep their pixel offset, clamped to the new size of that item (an item that shrinks below the offset moves the position to the next item), unless the axis now ends before them, which moves the position to the new end. A position at the end of a scrollable axis stays at the end while the count is unchanged.

## Options

| Name | Type | Description |
| --- | --- | --- |
| `rowCount`, `columnCount` | `number` | Positive whole numbers, up to one billion. |
| `rowHeight`, `columnWidth` | `number \| ((index: number) => number)` | One whole-pixel size for every row (column), or each row's (column's) size by its zero-based index. |
| `minimumRowHeight` | `number` | A function size below it, or not finite, counts as it. Default `16`. A very large viewport raises it so the mounted cells stay within budget. |
| `minimumColumnWidth` | `number` | The same for column widths. Default `24`. |
| `dataGeneration` | `string \| number` | Change it when the data behind the indices changes: the rows are read again and the mounted rows are measured again. |
| `sizeGeneration` | `string \| number` | Change it when only the sizes change. A size function is kept until either generation changes, so an inline function does not rebuild the axes each time. |
| `measuredRows` | `TableInfinityMeasuredRows` | Pass the `.value` of `useTableInfinityMeasuredRows` to give each row the height its cell in that column renders at: that column wraps, every other cell truncates, and `rowHeight` is the estimate until a row is measured. |
| `viewportWidth`, `viewportHeight` | `number` | The body viewport in whole CSS pixels; the header stays above it. |
| `headerHeight` | `number` | The header height in whole CSS pixels. |
| `direction` | `'ltr' \| 'rtl'` | Inherits the page direction when unset. |
| `viewportLabel`, `rowScrollbarLabel`, `columnScrollbarLabel` | `string` | Accessible names for the viewport and the two scrollbars, in the language of your application. |
| `getRow` | `(index: number) => T` | Returns a row by its zero-based index, synchronously. |
| `getColumn` | `(index: number) => TableColumn<T>` | Returns a column by its zero-based index, synchronously. `columnWidth` sets its width. |

## Returns

| Name | Type | Description |
| --- | --- | --- |
| `tableProps` | `ComputedRef<TableInfinityTableProps<T>>` | Spread it on `Table` with `v-bind="tableProps.value"`, plus a stable `id-key` and a `label`. Do not combine it with Table's row or column windowing plugins, or with plugins that change the row or column structure. |
| `scrollToCell` | `(rowIndex: number, columnIndex: number) => void` | Aligns the requested zero-based row and column with the viewport start, clamped at the table boundaries. |

## Best practices

- Keep cell content non-interactive, and make it fit its row.
- Round a viewport size read from layout to whole pixels before passing it. A size too large for the mounted cell budget throws a `RangeError`.
