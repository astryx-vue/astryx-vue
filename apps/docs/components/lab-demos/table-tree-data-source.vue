<script setup lang="ts">
import type { TableColumn } from '@astryx-vue/core'
import { Table } from '@astryx-vue/core'
import { useTableTreeDataSource } from '@astryx-vue/lab'

interface FileRow extends Record<string, unknown> {
  id: string
  name: string
  isFolder: boolean
}

const roots: FileRow[] = [
  { id: 'src', name: 'src', isFolder: true },
  { id: 'docs', name: 'docs', isFolder: true },
  { id: 'readme', name: 'README.md', isFolder: false },
]

// 假的服务端：等一会儿再返回一个文件夹里的内容。
function fetchFolder(folder: FileRow, signal: AbortSignal) {
  return new Promise<FileRow[]>((resolve, reject) => {
    const timer = setTimeout(resolve, 700, [
      { id: `${folder.id}/lib`, name: 'lib', isFolder: true },
      { id: `${folder.id}/index.ts`, name: 'index.ts', isFolder: false },
    ])
    signal.addEventListener('abort', () => {
      clearTimeout(timer)
      reject(signal.reason)
    })
  })
}

const columns: TableColumn<FileRow>[] = [
  { key: 'name', header: 'Name' },
  { key: 'id', header: 'Path' },
]

const files = useTableTreeDataSource<FileRow>({
  data: roots,
  idKey: 'id',
  isItemExpandable: file => file.isFolder,
  loadChildren: (folder, { signal }) => fetchFolder(folder, signal),
  loadingLabel: 'Loading files',
  errorLabel: 'Files did not load',
  retryLabel: 'Try again',
})
</script>

<template>
  <Table
    :data="files.visibleData.value"
    :columns="columns"
    id-key="id"
    label="Files"
    :plugins="{ tree: files.treePlugin, treeStatus: files.plugin }"
  />
</template>
