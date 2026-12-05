<script setup lang="ts">
import { provide, toRef } from 'vue'
import { transferListBusyKey } from './transferListBusy.js'

defineOptions({ name: 'AstryxTransferListBusyProvider' })

const props = defineProps<{ isBusy: boolean }>()
defineSlots<{ default: () => unknown }>()

provide(transferListBusyKey, toRef(props, 'isBusy'))
</script>

<template>
  <slot />
</template>
