<script setup lang="ts">
import type { TransferListOption } from '@astryx-vue/core'
import { TransferListSelector } from '@astryx-vue/core'
import { ref } from 'vue'

const columns = ref(['name', 'status'])
const options: readonly TransferListOption[] = [
  { value: 'name', label: 'Name' },
  { value: 'status', label: 'Status' },
  { value: 'owner', label: 'Owner' },
  { value: 'updated', label: 'Last updated' },
]
</script>

<template>
  <TransferListSelector
    v-model="columns"
    :options="options"
    label="Visible columns"
    commit-behavior="staged"
    has-search
  />
</template>
