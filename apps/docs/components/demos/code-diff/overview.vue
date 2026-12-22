<script setup lang="ts">
import { CodeDiff } from '@astryx-vue/core/CodeDiff'

const source = {
  path: 'src/cart/total.ts',
  before: `export function cartTotal(price: number, qty: number) {
  return price * qty
}
`,
  after: `export function cartTotal(price: number, qty: number): number {
  return Math.round(price * qty * 100) / 100
}
`,
}
</script>

<template>
  <CodeDiff :source="source" :collapsible="false" />
</template>
