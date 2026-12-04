---
title: useTableServerPagination
---

# useTableServerPagination

Pages a `Table` through a server that returns one numbered page and the total row count. The controls offer every page, and only the latest request can change the table.

<script setup lang="ts">
import { labTableServerPagination } from '../../../../components/lab-demos'
</script>

<ClientOnly><DemoExample :demo="labTableServerPagination" description="Each page arrives from a slow fake server. While it loads, the rows dim and the controls wait beside a spinner." locale="en" title="Server pages" /></ClientOnly>

## Import

```ts
import { useTableServerPagination } from '@astryx-vue/lab'
```

## Usage

```vue
<script setup lang="ts">
const orders = useTableServerPagination<Order>(() => ({
  loadPage: ({ page, pageSize, signal }) => fetchOrders({ page, pageSize, sort: sort.value, signal }),
  resetKey: sort.value,
  formatLoadingLabel: page => `Loading page ${page}`,
}))
</script>

<template>
  <Table :data="orders.data.value" :columns="columns" id-key="id" :plugins="{ pagination: orders.plugin }" />
</template>
```

- While a page loads, the shown rows stay in place, dimmed and inert, the table is `aria-busy`, and the controls are disabled beside a spinner, so a page press is ignored. Screen readers hear the `formatLoadingLabel` words, politely, when a page starts to load; a request that replaces one for the same page says nothing new.
- While the first page loads, up to five placeholder rows show and the table's empty state stays hidden.
- When rows were removed and the requested page is past the new last page, the hook loads the last page instead.
- A request that fails keeps the shown page. `error` holds the failure until the next request starts, and `retry()` requests the same page again.
- Pass the `signal` to your fetch call: it aborts when a newer request, a reset or an unmount replaces the request.

## Options

| Name | Type | Description |
| --- | --- | --- |
| `loadPage` | `(request: { page, pageSize, signal }) => Promise<{ rows: T[], totalItems: number }>` | Fetches one page, numbered from 1, and the number of rows on all pages. A `totalItems` that is not a finite number fails the request. |
| `resetKey` | `unknown` | Compared with `Object.is`. When it changes, the hook loads the first page again. Derive it from the sort and filter state that `loadPage` reads, as a string or a stable object. |
| `pageSize` | `number` | Rows per page, passed to `loadPage`. A change returns to the first page. Default `10`. |
| `pagination` | `TableServerPaginationDisplay` | Display options for the controls, the same that `useTablePagination` takes: `variant`, `position`, `align`, `size`, `label`, `pageSizeOptions` and `onPageSizeChange`. A page-size pick loads page 1 once, at the new size. |
| `formatLoadingLabel` | `(page: number) => string` | The words screen readers hear when a page starts to load. |

## Returns

| Name | Type | Description |
| --- | --- | --- |
| `data` | `ComputedRef<T[]>` | The rows of the shown page. Pass them to `Table`'s `data`. |
| `plugin` | `TablePlugin<T>` | Pass it to `Table` as `plugins: { pagination: plugin }`. It draws the controls and the loading state. |
| `page` | `ComputedRef<number>` | The shown page, from 1. |
| `totalItems` | `ComputedRef<number>` | The row count the shown page reported, or 0 before the first page loads. |
| `isLoading` | `Ref<boolean>` | True while a page request is in flight. |
| `error` | `Ref<Error \| null>` | Why the latest request failed. A rejection that is not an `Error` becomes the cause of one. |
| `retry` | `() => void` | Requests the latest requested page again. |

## Best practices

- Show `error` with a retry action near the table, in a live region such as an error `Banner` with `role="alert"`, so screen readers hear it.
- Do not slice `data` again or combine this plugin with another pagination plugin. Each page already holds only its own rows.
