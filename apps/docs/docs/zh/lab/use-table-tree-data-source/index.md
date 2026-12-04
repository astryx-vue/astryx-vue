---
title: useTableTreeDataSource
---

# useTableTreeDataSource

树形表格的一行展开时再加载它的子行。它包着 core 的 `useTableTreeState`，所以表格照样有缩进、展开按钮和全部展开。

<script setup lang="ts">
import { labTableTreeDataSource } from '../../../../components/lab-demos'
</script>

<ClientOnly><DemoExample :demo="labTableTreeDataSource" description="展开一个文件夹。第一次展开时加载里面的内容，下面跟一行加载提示。" locale="zh" title="展开时加载子行" /></ClientOnly>

## 引入

```ts
import { useTableTreeDataSource } from '@astryx-vue/lab'
```

## 用法

```vue
<script setup lang="ts">
const files = useTableTreeDataSource<FileRow>(() => ({
  data: roots.value,
  idKey: 'id',
  isItemExpandable: file => file.isFolder,
  loadChildren: (folder, { signal }) => fetchFolder(folder.id, { signal }),
  loadingLabel: '正在加载文件',
  errorLabel: '文件没有加载出来',
  retryLabel: '重试',
}))
</script>

<template>
  <Table
    :data="files.visibleData.value"
    :columns="columns"
    id-key="id"
    :plugins="{ tree: files.treePlugin, treeStatus: files.plugin }"
  />
</template>
```

- 一行的子行在加载时，这一行带 `aria-busy`，下面跟一行加载提示。每次一个看得见的行开始加载，读屏礼貌地念一次 `loadingLabel`。
- 加载失败时换成错误行和重试按钮，并立即播报。重试时焦点回到这一行的展开按钮，因为错误行会消失。
- 加载好的子行留着，再次展开不再请求。子行还在加载时收起这一行会中止加载。
- 已经在 `childrenKey` 下带着子行的行不加载。返回空结果的行会去掉展开按钮；按钮原来拿着焦点时，焦点交给放按钮的那一格。

## 选项

除了下面这些，`idKey`、`childrenKey`、`sortSiblings`、`indent`、`treeColumnKey`、`hasExpandAllControl`、`hasRowClickExpansion` 原样交给 `useTableTreeState`。

| 名称 | 类型 | 说明 |
| --- | --- | --- |
| `data` | `readonly T[]` | 根行。一行可以已经带着子行，放在 `childrenKey` 下。 |
| `isItemExpandable` | `(item: T) => boolean` | 还没加载子行的一行要不要显示展开按钮。 |
| `loadChildren` | `(item: T, options: { signal }) => Promise<T[]>` | 一行展开时取它的子行。行收起、`resetKey` 变了或调用方卸载时 signal 中止。 |
| `resetKey` | `unknown` | 按 `Object.is` 比较。变了就忘掉加载好的子行，收起所有行。 |
| `loadingLabel` | `string` | 显示在加载行里并播报。 |
| `errorLabel` | `string` | 显示在错误行里并播报。 |
| `retryLabel` | `string` | 重新加载子行的按钮名字。 |

## 返回值

| 名称 | 类型 | 说明 |
| --- | --- | --- |
| `visibleData` | `ComputedRef<T[]>` | 要显示的行，交给 `Table` 的 `data`。 |
| `treePlugin` | `TablePlugin<T>` | core 的树形插件：缩进、展开按钮和全部展开。 |
| `plugin` | `TablePlugin<T>` | 放在树形插件后面，画加载行和错误行。 |
