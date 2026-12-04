---
title: useTableRowExpansionDataSource
---

# useTableRowExpansionDataSource

Loads a `Table` row's detail content when its panel opens. It returns the `renderExpanded` function for `useTableRowExpansion`.

<script setup lang="ts">
import { labTableRowExpansionDataSource } from '../../../../components/lab-demos'
</script>

<ClientOnly><DemoExample :demo="labTableRowExpansionDataSource" description="Open an order. Its details load the first time; a second open shows them at once." locale="en" title="Load details on open" /></ClientOnly>

## Import

```ts
import { useTableRowExpansionDataSource } from '@astryx-vue/lab'
```

## Usage

```ts
const details = useTableRowExpansionDataSource<Order, OrderDetail>({
  getRowKey: order => order.id,
  loadContent: (order, { signal }) => fetchOrderDetail(order.id, { signal }),
  renderContent: detail => h(OrderDetailView, { detail }),
  loadingLabel: 'Loading order details',
  errorLabel: 'Order details did not load',
  retryLabel: 'Try again',
})
const expansion = useTableRowExpansion<Order>(() => ({
  expandedKeys: expandedKeys.value,
  onToggle,
  getRowKey: order => order.id,
  renderExpanded: details.renderExpanded,
}))
```

- While the content loads, the panel is `aria-busy` and shows the loading words under a spinner. Screen readers hear `loadingLabel` politely.
- A failed load shows an error with a retry action and is announced assertively. The retry keeps focus in the panel.
- Loaded content stays until `resetKey` changes, so a row that opens again shows it without a new request. A row that collapses while its content loads aborts the load; a failure from before the panel opened loads again at once.

## Options

| Name | Type | Description |
| --- | --- | --- |
| `getRowKey` | `(item: T) => string` | The key that `useTableRowExpansion` uses for the row. |
| `loadContent` | `(item: T, options: { signal }) => Promise<D>` | Fetches the row's detail content. The signal aborts when the row collapses, when `resetKey` changes, or when the table unmounts. |
| `renderContent` | `(content: D, item: T) => VNodeChild` | Renders the loaded content in the panel. |
| `resetKey` | `unknown` | Compared with `Object.is`. A change forgets the loaded content, so open rows load again. |
| `loadingLabel` | `string` | Shown and announced while the content loads. |
| `errorLabel` | `string` | Shown and announced when the load fails. |
| `retryLabel` | `string` | The name of the action that loads the content again. |

## Returns

| Name | Type | Description |
| --- | --- | --- |
| `renderExpanded` | `(item: T) => VNodeChild` | Pass it to `useTableRowExpansion` as `renderExpanded`. |
