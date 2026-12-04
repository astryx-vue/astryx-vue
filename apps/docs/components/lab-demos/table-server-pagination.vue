<script setup lang="ts">
import type { TableColumn } from '@astryx-vue/core'
import { Table } from '@astryx-vue/core'
import { useTableServerPagination } from '@astryx-vue/lab'

interface Order extends Record<string, unknown> {
  id: string
  customer: string
  total: string
}

const ALL: Order[] = Array.from({ length: 47 }, (_, index) => ({
  id: `#${1001 + index}`,
  customer: ['Ada', 'Grace', 'Linus', 'Margaret', 'Ken'][index % 5]!,
  total: `$${((index * 37) % 500) + 20}.00`,
}))

// 假的服务端：等一会儿再返回一页和总行数。
function fetchOrders(page: number, pageSize: number, signal: AbortSignal) {
  return new Promise<{ rows: Order[], totalItems: number }>((resolve, reject) => {
    const timer = setTimeout(() => {
      const start = (page - 1) * pageSize
      resolve({ rows: ALL.slice(start, start + pageSize), totalItems: ALL.length })
    }, 600)
    signal.addEventListener('abort', () => {
      clearTimeout(timer)
      reject(signal.reason)
    })
  })
}

const columns: TableColumn<Order>[] = [
  { key: 'id', header: 'Order' },
  { key: 'customer', header: 'Customer' },
  { key: 'total', header: 'Total', align: 'end' },
]

const orders = useTableServerPagination<Order>({
  loadPage: ({ page, pageSize, signal }) => fetchOrders(page, pageSize, signal),
  pageSize: 5,
  formatLoadingLabel: page => `Loading page ${page}`,
})
</script>

<template>
  <Table
    :data="orders.data.value"
    :columns="columns"
    id-key="id"
    label="Orders"
    :plugins="{ pagination: orders.plugin }"
  />
</template>
