---
title: useTablePrefetch
---

# useTablePrefetch

用户看起来要打开 Table 的某一行时（指针停在上面、键盘焦点停在里面、按下去）提前告诉你，好让页面先把这一行的详情取回来。插件自己不发请求：加载什么由你的回调决定，留多久由你的缓存决定。

## 引入

```ts
import { useTablePrefetch } from '@astryx-vue/lab'
```

## 用法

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

- 鼠标、触控笔的指针停在一行上，或键盘焦点停在一行里，过 `delay` 毫秒报告；提前离开就取消。
- 鼠标、触控笔的主键按下立即报告。触屏在抬起时、手指还在落下的那一行（`scope: 'cell'` 时是那一格）上才报告；变成滚动的触摸不报告。
- 用户要求省流量（浏览器的 Save-Data 或 `prefers-reduced-data`）时，只有按下才报告。
- 每条数据只报告一次（按格子时每格一次），直到它的预取失败。Table 用新的数据对象渲染这一行时（比如这条数据的字段变了）会再报告。
- 只报告平铺数据的表体行，不报告表头，也不报告手写行列的表格。分组、树这类插件改了行结构时，表格分不清数据行和插件加的行，一行都不报告；自己写的插件改了行或格子却没声明 `rowModel: 'flat'` 时也一样。
- 插件只在表格的滚动区上监听，不给行和格子加处理器，不改标记、焦点和激活方式。行、格子自己的处理器阻止了默认行为时不报告，但离开照样取消。

## 选项

| 名称 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `onPrefetch` | `(request: TablePrefetchRequest<T>) => unknown` | — | 报告时调用，参数是 `{ item, rowKey, columnKey?, trigger }`。返回预取的 promise：它被拒绝或回调抛错时不报错，下一次意图会再报告这一行。调用的总是最新的函数。 |
| `scope` | `'row' \| 'cell'` | `'row'` | `'row'` 一行的任何一格都算这一行；`'cell'` 每一格单独报告，`columnKey` 是格子所在列的 key。 |
| `delay` | `number` | `150` | 指针或键盘焦点停多少毫秒才报告。 |
| `isEnabled` | `boolean` | `true` | 设成 `false` 时不再报告，正在等的报告也取消。 |

选项可以传 getter 或 ref，改了随时生效；换 `scope` 或停用会取消正在等的报告。

`TablePrefetchRequest` 的字段：`item` 是这一行的数据；`rowKey` 是 Table `idKey` 的值，行没有这个字段时是它在 `data` 里的序号；`columnKey` 只在 `scope` 是 `'cell'` 时有；`trigger` 是 `'hover'`、`'focus'` 或 `'press'`。

## 返回值

| 名称 | 类型 | 说明 |
| --- | --- | --- |
| `plugin` | `TablePlugin<T>` | 放进 Table 的 `plugins`，用你自己起的名字。 |

## 最佳实践

- 从缓存返回 promise，例如 `warm(item.id, () => fetchOrder(item.id))`，加载失败时下一次意图会重试。
- 主单元格里仍放一个链接或按钮作为打开这一行的方式。插件只是提前取数据，不会打开任何东西。
- 不要在 `onPrefetch` 里改数据或打开这一行：报告只是猜测，用户可能根本不会打开。
