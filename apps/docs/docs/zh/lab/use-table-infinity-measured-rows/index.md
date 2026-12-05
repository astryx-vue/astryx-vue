---
title: useTableInfinityMeasuredRows
---

# useTableInfinityMeasuredRows

给 [useTableInfinityVirtualization](/lab/use-table-infinity-virtualization) 按需量行高：每一行取它在某一列那一格渲染出来的高度。只有引入它的页面才带上量高的代码。示例见 useTableInfinityVirtualization 页面里的「Measured」。

## 引入

```ts
import { useTableInfinityMeasuredRows } from '@astryx-vue/lab'
```

## 用法

```ts
const measuredRows = useTableInfinityMeasuredRows({ columnIndex: 0 })
const infinity = useTableInfinityVirtualization<Row>(() => ({
  // …其余选项
  rowHeight: 32, // 量到之前的估计
  measuredRows: measuredRows.value,
}))
```

- 每一行挂载时带一份被量那一格的隐藏、惰性（`inert`、`aria-hidden`）副本，所以那一列在窗口里时这一格渲染两次；副本上的 ResizeObserver 给出这一行的高度。
- 被量那一列换行，别的格子截断文字，所以列滚动时行高不变；更高的非文字内容仍会撑高这一行。
- 量到的高度低于 `minimumRowHeight` 时按它算。行变高或变矮时，第一个可见行保持原来的偏移；停在终点的位置仍停在终点。
- 量到的行高按数据代次缓存：换了 `dataGeneration` 或被量的列就从头量，换 `sizeGeneration` 保留。每次修剪保留挂载的行，另外最多保留 512 行。
- 没有 ResizeObserver 时，行一直按 `rowHeight` 估计。

## 选项

| 名称 | 类型 | 说明 |
| --- | --- | --- |
| `columnIndex` | `number` | 决定行高的那一列，从 0 计，要小于传给 useTableInfinityVirtualization 的 `columnCount`。 |

## 返回值

| 名称 | 类型 | 说明 |
| --- | --- | --- |
| `measuredRows` | `ComputedRef<TableInfinityMeasuredRows>` | 把 `.value` 作为 `measuredRows` 传给 useTableInfinityVirtualization；不传就停止量高，写给各行的高度会去掉。 |

## 最佳实践

- 被量那一格不要有副作用，别的格子保持一行。
