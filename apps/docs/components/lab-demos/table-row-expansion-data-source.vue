<script setup lang="ts">
import type { TableColumn } from '@astryx-vue/core'
import { Table, Text, useTableRowExpansion } from '@astryx-vue/core'
import { useTableRowExpansionDataSource } from '@astryx-vue/lab'
import { h, ref } from 'vue'

interface Order extends Record<string, unknown> {
  id: string
  customer: string
}

const orders: Order[] = [
  { id: '#1001', customer: 'Ada' },
  { id: '#1002', customer: 'Grace' },
  { id: '#1003', customer: 'Linus' },
]

// 假的服务端：等一会儿再返回这一单的明细。
function fetchDetail(order: Order, signal: AbortSignal) {
  return new Promise<string>((resolve, reject) => {
    const timer = setTimeout(resolve, 700, `${order.customer} ordered 3 items, shipped yesterday.`)
    signal.addEventListener('abort', () => {
      clearTimeout(timer)
      reject(signal.reason)
    })
  })
}

const columns: TableColumn<Order>[] = [
  { key: 'id', header: 'Order' },
  { key: 'customer', header: 'Customer' },
]

const expandedKeys = ref<ReadonlySet<string>>(new Set())
const details = useTableRowExpansionDataSource<Order, string>({
  getRowKey: order => order.id,
  loadContent: (order, { signal }) => fetchDetail(order, signal),
  renderContent: detail => h(Text, () => detail),
  loadingLabel: 'Loading order details',
  errorLabel: 'Order details did not load',
  retryLabel: 'Try again',
})
const expansion = useTableRowExpansion<Order>(() => ({
  expandedKeys: expandedKeys.value,
  onToggle: (key) => {
    const next = new Set(expandedKeys.value)
    if (next.has(key))
      next.delete(key)
    else
      next.add(key)
    expandedKeys.value = next
  },
  getRowKey: order => order.id,
  renderExpanded: details.renderExpanded,
}))
</script>

<template>
  <Table :data="orders" :columns="columns" id-key="id" label="Orders" :plugins="{ expansion }" />
</template>
