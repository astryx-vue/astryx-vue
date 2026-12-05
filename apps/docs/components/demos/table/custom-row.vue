<script setup lang="ts">
import {
  Table,
  TableBody,
  TableCell,
  TableHeader,
  TableHeaderCell,
  TableRow,
} from '@astryx-vue/core/Table'
import { Text } from '@astryx-vue/core/Text'

interface Order {
  id: string
  customer: string
  status: 'Processing' | 'Shipped' | 'Delivered' | 'Cancelled'
  total: number
  cancelledOn?: string
}

const orders: Order[] = [
  { id: '1042', customer: 'Ana Costa', status: 'Shipped', total: 120 },
  { id: '1043', customer: 'Bruno Silva', status: 'Cancelled', total: 64.5, cancelledOn: '12 March' },
  { id: '1044', customer: 'Chen Wei', status: 'Processing', total: 310.25 },
  { id: '1045', customer: 'Dana Levi', status: 'Delivered', total: 42 },
  { id: '1046', customer: 'Emeka Obi', status: 'Shipped', total: 89.99 },
]

const COLUMN_COUNT = 4
const price = new Intl.NumberFormat('en-GB', { style: 'currency', currency: 'GBP' })
</script>

<template>
  <!-- 表格由子组件拼成：已取消的订单只渲染一个横跨全部列的单元格，
       其余订单每列一个单元格。colSpan 要写成表格实际渲染的列数。 -->
  <Table>
    <TableHeader>
      <TableRow is-header-row>
        <TableHeaderCell>Order</TableHeaderCell>
        <TableHeaderCell>Customer</TableHeaderCell>
        <TableHeaderCell>Status</TableHeaderCell>
        <TableHeaderCell align="end">
          Total
        </TableHeaderCell>
      </TableRow>
    </TableHeader>
    <TableBody>
      <TableRow v-for="order in orders" :key="order.id">
        <TableCell v-if="order.status === 'Cancelled'" :col-span="COLUMN_COUNT">
          <Text type="supporting" color="secondary">
            Order #{{ order.id }} was cancelled on {{ order.cancelledOn }}. Refund sent to {{ order.customer }}.
          </Text>
        </TableCell>
        <template v-else>
          <TableCell>#{{ order.id }}</TableCell>
          <TableCell>{{ order.customer }}</TableCell>
          <TableCell>{{ order.status }}</TableCell>
          <TableCell align="end">
            {{ price.format(order.total) }}
          </TableCell>
        </template>
      </TableRow>
    </TableBody>
  </Table>
</template>
