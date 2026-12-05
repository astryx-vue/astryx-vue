---
title: useTableServerPagination
---

# useTableServerPagination

服务端每次返回一页编号分页的数据和总行数时，用它给 `Table` 分页。分页控件列出所有页，只有最新的请求能改动表格。

<script setup lang="ts">
import { labTableServerPagination } from '../../../../components/lab-demos'
</script>

<ClientOnly><DemoExample :demo="labTableServerPagination" description="每一页都从一个很慢的假服务端取来。加载时行变淡，控件停用，旁边转一个小圈。" locale="zh" title="服务端分页" /></ClientOnly>

## 引入

```ts
import { useTableServerPagination } from '@astryx-vue/lab'
```

## 用法

```vue
<script setup lang="ts">
const orders = useTableServerPagination<Order>(() => ({
  loadPage: ({ page, pageSize, signal }) => fetchOrders({ page, pageSize, sort: sort.value, signal }),
  resetKey: sort.value,
  formatLoadingLabel: page => `正在加载第 ${page} 页`,
}))
</script>

<template>
  <Table :data="orders.data.value" :columns="columns" id-key="id" :plugins="{ pagination: orders.plugin }" />
</template>
```

- 加载一页时，显示着的行留在原地，变淡并且 inert，表格带 `aria-busy`，分页控件停用、旁边转一个小圈，点页码不起作用。一页开始加载时读屏礼貌地念一次 `formatLoadingLabel` 的文字；换成同一页的新请求不再重复念。
- 首次加载时显示最多五行占位，表格的空状态先不出现。
- 删掉行之后请求的页落在新的最后一页之后时，改为加载最后一页。
- 请求失败时显示着的页保持不变。`error` 留着失败原因，直到下一次请求开始；`retry()` 把同一页再请求一次。
- 把 `signal` 交给你的请求：有更新的请求、重置或卸载取代这一次时它会中止。

## 选项

| 名称 | 类型 | 说明 |
| --- | --- | --- |
| `loadPage` | `(request: { page, pageSize, signal }) => Promise<{ rows: T[], totalItems: number }>` | 取一页（从 1 计）和所有页的总行数。`totalItems` 不是有限数字时这次请求算失败。 |
| `resetKey` | `unknown` | 按 `Object.is` 比较，变了就重新加载第 1 页。用 `loadPage` 读到的排序和筛选状态算出它，传字符串或稳定的对象。 |
| `pageSize` | `number` | 每页行数，传给 `loadPage`。变了回到第 1 页。默认 `10`。 |
| `pagination` | `TableServerPaginationDisplay` | 分页控件的显示选项，和 `useTablePagination` 一样：`variant`、`position`、`align`、`size`、`label`、`pageSizeOptions`、`onPageSizeChange`。选了新的每页条数时，按新条数只加载一次第 1 页。 |
| `formatLoadingLabel` | `(page: number) => string` | 一页开始加载时读屏念的话。 |

## 返回值

| 名称 | 类型 | 说明 |
| --- | --- | --- |
| `data` | `ComputedRef<T[]>` | 显示着的那一页的行，交给 `Table` 的 `data`。 |
| `plugin` | `TablePlugin<T>` | 以 `plugins: { pagination: plugin }` 交给 `Table`，画分页控件和加载状态。 |
| `page` | `ComputedRef<number>` | 显示着的页，从 1 计。 |
| `totalItems` | `ComputedRef<number>` | 显示着的那一页报告的总行数，第一页加载之前是 0。 |
| `isLoading` | `Ref<boolean>` | 有页面请求在跑时为 true。 |
| `error` | `Ref<Error \| null>` | 最近一次请求为什么失败。拒绝的原因不是 `Error` 时，包成一个以它为 cause 的 `Error`。 |
| `retry` | `() => void` | 把最近请求的那一页再请求一次。 |

## 最佳实践

- 在表格旁边用带重试的提示显示 `error`，放在 live region 里（例如带 `role="alert"` 的错误 `Banner`），读屏才念得到。
- 不要再切一次 `data`，也不要和别的分页插件一起用。每一页本来就只有自己的行。
