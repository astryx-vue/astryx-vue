---
title: useTableTreeDataSource
---

# useTableTreeDataSource

Loads the children of a tree row when it expands. It wraps the core `useTableTreeState`, so the table gets the usual indent, expand buttons and expand-all control.

<script setup lang="ts">
import { labTableTreeDataSource } from '../../../../components/lab-demos'
</script>

<ClientOnly><DemoExample :demo="labTableTreeDataSource" description="Expand a folder. Its contents load the first time, with a loading row under it." locale="en" title="Load children on expand" /></ClientOnly>

## Import

```ts
import { useTableTreeDataSource } from '@astryx-vue/lab'
```

## Usage

```vue
<script setup lang="ts">
const files = useTableTreeDataSource<FileRow>(() => ({
  data: roots.value,
  idKey: 'id',
  isItemExpandable: file => file.isFolder,
  loadChildren: (folder, { signal }) => fetchFolder(folder.id, { signal }),
  loadingLabel: 'Loading files',
  errorLabel: 'Files did not load',
  retryLabel: 'Try again',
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

- While a row's children load, the row is `aria-busy` and a loading row follows it. Screen readers hear `loadingLabel` politely each time a visible row starts to load.
- A failed load shows an error row with a retry action, announced assertively. The retry moves focus to the row's expand button, since the error row goes away.
- Loaded children stay, so a row that expands again shows them without a new request. A row that collapses while its children load aborts the load.
- A row that already carries its children under `childrenKey` never loads. A row whose answer is empty loses its expand button; when that button held focus, the cell that held it takes focus.

## Options

Besides the options below, `idKey`, `childrenKey`, `sortSiblings`, `indent`, `treeColumnKey`, `hasExpandAllControl` and `hasRowClickExpansion` pass through to `useTableTreeState`.

| Name | Type | Description |
| --- | --- | --- |
| `data` | `readonly T[]` | The root rows. A row can carry its children already, under `childrenKey`. |
| `isItemExpandable` | `(item: T) => boolean` | Whether a row without loaded children shows an expand button. |
| `loadChildren` | `(item: T, options: { signal }) => Promise<T[]>` | Fetches the children of one row when it expands. The signal aborts when the row collapses, when `resetKey` changes, or when the caller unmounts. |
| `resetKey` | `unknown` | Compared with `Object.is`. A change forgets the loaded children and collapses every row. |
| `loadingLabel` | `string` | Shown in the loading row and announced. |
| `errorLabel` | `string` | Shown in the error row and announced. |
| `retryLabel` | `string` | The name of the action that loads the children again. |

## Returns

| Name | Type | Description |
| --- | --- | --- |
| `visibleData` | `ComputedRef<T[]>` | The rows to show. Pass them to `Table`'s `data`. |
| `treePlugin` | `TablePlugin<T>` | The core tree plugin: indent, expand buttons and expand-all. |
| `plugin` | `TablePlugin<T>` | Put it after the tree plugin. It draws the loading and error rows. |
