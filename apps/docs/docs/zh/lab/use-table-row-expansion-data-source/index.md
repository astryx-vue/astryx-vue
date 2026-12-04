---
title: useTableRowExpansionDataSource
---

# useTableRowExpansionDataSource

`Table` 一行的详情面板打开时再加载它的内容。返回给 `useTableRowExpansion` 用的 `renderExpanded`。

<script setup lang="ts">
import { labTableRowExpansionDataSource } from '../../../../components/lab-demos'
</script>

<ClientOnly><DemoExample :demo="labTableRowExpansionDataSource" description="打开一单。第一次打开时加载明细，再打开直接显示。" locale="zh" title="打开时加载详情" /></ClientOnly>

## 引入

```ts
import { useTableRowExpansionDataSource } from '@astryx-vue/lab'
```

## 用法

```ts
const details = useTableRowExpansionDataSource<Order, OrderDetail>({
  getRowKey: order => order.id,
  loadContent: (order, { signal }) => fetchOrderDetail(order.id, { signal }),
  renderContent: detail => h(OrderDetailView, { detail }),
  loadingLabel: '正在加载订单明细',
  errorLabel: '订单明细没有加载出来',
  retryLabel: '重试',
})
const expansion = useTableRowExpansion<Order>(() => ({
  expandedKeys: expandedKeys.value,
  onToggle,
  getRowKey: order => order.id,
  renderExpanded: details.renderExpanded,
}))
```

- 加载内容时面板带 `aria-busy`，显示一个小圈和下面的加载文字。读屏礼貌地念一次 `loadingLabel`。
- 加载失败时显示错误和重试按钮，并立即播报。重试时焦点留在面板里。
- 加载好的内容一直留到 `resetKey` 变，所以再次打开的行直接显示，不再请求。内容还在加载时收起这一行会中止加载；面板打开之前就失败过的，打开时马上重新加载。

## 选项

| 名称 | 类型 | 说明 |
| --- | --- | --- |
| `getRowKey` | `(item: T) => string` | `useTableRowExpansion` 给这一行用的键。 |
| `loadContent` | `(item: T, options: { signal }) => Promise<D>` | 取这一行的详情内容。行收起、`resetKey` 变了或表格卸载时 signal 中止。 |
| `renderContent` | `(content: D, item: T) => VNodeChild` | 在面板里渲染加载好的内容。 |
| `resetKey` | `unknown` | 按 `Object.is` 比较。变了就忘掉加载好的内容，打开着的行重新加载。 |
| `loadingLabel` | `string` | 加载时显示并播报。 |
| `errorLabel` | `string` | 加载失败时显示并播报。 |
| `retryLabel` | `string` | 重新加载按钮的名字。 |

## 返回值

| 名称 | 类型 | 说明 |
| --- | --- | --- |
| `renderExpanded` | `(item: T) => VNodeChild` | 作为 `renderExpanded` 交给 `useTableRowExpansion`。 |
