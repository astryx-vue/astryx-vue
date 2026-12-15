---
title: useTablePrefetch
---

# useTablePrefetch

Tells you when a person looks about to open a Table row (a pointer rests on it, keyboard focus rests in it, or a press lands on it), so the page can fetch that row's details ahead of time. The plugin sends no request itself: your callback decides what to load, and your cache decides how long to keep it.

## Import

```ts
import { useTablePrefetch } from '@astryx-vue/lab'
```

## Usage

```vue
<script setup lang="ts">
const prefetch = useTablePrefetch<Order>({
  onPrefetch: ({ item }) => cache.warm(['order', item.id], () => fetchOrder(item.id)),
})
</script>

<template>
  <Table :data="orders" :columns="columns" id-key="id" :plugins="{ prefetch }" />
</template>
```

- A mouse or pen pointer that rests on a row, or keyboard focus that rests in it, reports after `delay` milliseconds; leaving first cancels it.
- A primary mouse or pen press reports at once. A touch reports when it lifts on the row it landed on (with `scope: 'cell'`, on the cell it landed on); a touch that turns into a scroll does not report.
- When the person asks for reduced data (the browser's Save-Data or `prefers-reduced-data`), only a press reports.
- Each data item reports once (each of its cells once by cell), until its prefetch fails. A row reports again once Table renders it with a new item object, as when the item's fields change.
- Only body rows of a flat dataset report: not header cells, and not rows you compose as children. Under another row model, such as grouping or a tree, Table cannot tell data rows from the rows a plugin adds, so no row reports; the same goes beside a plugin of your own that patches rows or cells without declaring `rowModel: 'flat'`.
- The plugin listens on the table's scroll region only. It adds no handler to rows or cells and changes no markup, focus or activation. When a row or cell handler prevents the default, nothing reports, but leaving still cancels.

## Options

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| `onPrefetch` | `(request: TablePrefetchRequest<T>) => unknown` | — | Called with `{ item, rowKey, columnKey?, trigger }`. Return the prefetch promise: a rejected promise or a thrown error stays silent, and the next intent reports that row again. The latest function is the one called. |
| `scope` | `'row' \| 'cell'` | `'row'` | `'row'` counts any cell of a row as that row; `'cell'` reports each cell, with `columnKey` set to its column's key. |
| `delay` | `number` | `150` | How many milliseconds a pointer or keyboard focus rests before it reports. |
| `isEnabled` | `boolean` | `true` | Set to `false` to stop reporting and cancel any pending report. |

Options can be a getter or a ref and take effect when they change; changing `scope` or disabling cancels any pending report.

`TablePrefetchRequest` fields: `item` is the row's data; `rowKey` is its Table `idKey` value, or its index in `data` when the row has no such field; `columnKey` is present only when `scope` is `'cell'`; `trigger` is `'hover'`, `'focus'` or `'press'`.

## Returns

| Name | Type | Description |
| --- | --- | --- |
| `plugin` | `TablePlugin<T>` | Pass it in Table `plugins` under a name of your own. |

## Best practices

- Return the promise from your cache, such as `warm(item.id, () => fetchOrder(item.id))`, so a failed load is tried again on the next intent.
- Keep a link or button in the main cell as the way to open the row. The plugin only warms data; it does not open anything.
- Do not change data or open the row in `onPrefetch`. A report is a guess, and the person may never open the row.
