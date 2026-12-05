---
title: useTableInfinityVirtualization
---

# useTableInfinityVirtualization

实验性的两轴滚动，给只读表格用：行数、列数可以远超浏览器的布局上限，行高、列宽可以定长，也可以逐项不同。`Table` 仍然渲染原生的表头和表体，只挂载视口附近的格子。

<script setup lang="ts">
import { labTableInfinity } from '../../../../components/lab-demos'
</script>

<ClientOnly><DemoExample :demo="labTableInfinity" description="十亿行、一百万列。切换定长、按下标的尺寸和按备注量出的行高，按钮跳到第一格、正中和最后一格。" locale="zh" title="两轴无限表格" /></ClientOnly>

## 引入

```ts
import { useTableInfinityVirtualization } from '@astryx-vue/lab'
```

## 用法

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
  viewportLabel: '归档视口',
  rowScrollbarLabel: '滚动行',
  columnScrollbarLabel: '滚动列',
  getRow: index => ({ id: index }),
  getColumn: index => ({ key: String(index), header: `第 ${index + 1} 列`, renderCell: row => `R${row.id + 1} C${index + 1}` }),
}))
</script>

<template>
  <Table v-bind="infinity.tableProps.value" id-key="id" label="归档" />
</template>
```

- 滚轮和触控板滚动附近的格子。每条滚动条都能到达整个范围，跟的是逻辑上的行和列而不是像素，并且可以用键盘操作：Home、End、PageUp、PageDown 和方向键（方向键一次走一行或一列）。点轨道跳到对应位置，拖滑块按逻辑项移动。
- 拖滑块一下跳出挂载的窗口时，这条轴只挂载可见的行或列；滑块停下 100ms 且过了 3 帧、或者松开之后，再补回前后的缓冲区。滚轮、键盘、点轨道和 `scrollToCell` 始终挂完整的窗口。
- 只有挂载的格子暴露给辅助技术。表格带 `aria-rowcount`、`aria-colcount`，每一行、每一格带 `aria-rowindex`、`aria-colindex`。
- 不写 `direction` 时继承页面方向，并跟着祖先元素的方向变化；写 `ltr` 或 `rtl` 时覆盖它。
- 尺寸或数量变化时，第一个可见的行和列保持原来的像素偏移，偏移夹在这一项的新尺寸以内（变得比偏移还小的项会把位置推到下一项）；轴现在在它们之前就结束了时，位置挪到新的终点。数量不变时，停在可滚动轴终点的位置仍停在终点。

## 选项

| 名称 | 类型 | 说明 |
| --- | --- | --- |
| `rowCount`、`columnCount` | `number` | 正整数，最多十亿。 |
| `rowHeight`、`columnWidth` | `number \| ((index: number) => number)` | 所有行（列）一个整像素尺寸，或者按从 0 计的下标给出每一行（列）的尺寸。 |
| `minimumRowHeight` | `number` | 尺寸函数给出的行高低于它（或不是有限数字）时按它算。默认 `16`。很大的视口会把它抬高，让挂载的格子数不超出预算。 |
| `minimumColumnWidth` | `number` | 同上，用于列宽。默认 `24`。 |
| `dataGeneration` | `string \| number` | 下标背后的数据变了就换一个值：行会重新读取，挂载的行会重新量高。 |
| `sizeGeneration` | `string \| number` | 只有尺寸变了时换一个值。尺寸函数在两个代次都没变之前一直沿用同一个，所以内联函数不会让轴每次都重建。 |
| `measuredRows` | `TableInfinityMeasuredRows` | 传 `useTableInfinityMeasuredRows` 返回值的 `.value`，每一行取它在那一列那一格渲染出来的高度：那一列换行，别的格子截断，量到之前按 `rowHeight` 估计。 |
| `viewportWidth`、`viewportHeight` | `number` | 表体视口的整像素宽高，表头在它上面。 |
| `headerHeight` | `number` | 表头的整像素高度。 |
| `direction` | `'ltr' \| 'rtl'` | 不写时继承页面方向。 |
| `viewportLabel`、`rowScrollbarLabel`、`columnScrollbarLabel` | `string` | 视口和两条滚动条的无障碍名称，用应用的语言写。 |
| `getRow` | `(index: number) => T` | 同步按从 0 计的下标取一行。 |
| `getColumn` | `(index: number) => TableColumn<T>` | 同步按从 0 计的下标取一列。宽度由 `columnWidth` 决定。 |

## 返回值

| 名称 | 类型 | 说明 |
| --- | --- | --- |
| `tableProps` | `ComputedRef<TableInfinityTableProps<T>>` | 用 `v-bind="tableProps.value"` 展开到 `Table` 上，再给稳定的 `id-key` 和 `label`。不要和 `Table` 的行列窗口化插件或改变行列结构的插件一起用。 |
| `scrollToCell` | `(rowIndex: number, columnIndex: number) => void` | 把指定的行和列（从 0 计）对齐视口起点，到表格边界为止。 |

## 最佳实践

- 格子内容不要可交互，并且放得进这一行。
- 视口尺寸取自布局时，取整到像素再传进来；尺寸太大时会抛出 `RangeError`，因为挂载的格子会超出预算。
