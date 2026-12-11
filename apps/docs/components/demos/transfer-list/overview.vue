<script setup lang="ts">
import type { TransferListOption } from '@astryx-vue/core'
import { TransferList } from '@astryx-vue/core'
import { ref } from 'vue'

const selected = ref(['name'])
const options: readonly TransferListOption[] = [
  { value: 'name', label: 'Name' },
  { value: 'owner', label: 'Owner' },
  { value: 'status', label: 'Status' },
]
</script>

<template>
  <div class="transfer-list-overview">
    <TransferList
      v-model="selected"
      :options="options"
      label="Visible columns"
      is-label-hidden
      selected-label="Selected"
      available-label="Available"
    />
  </div>
</template>

<style scoped>
.transfer-list-overview {
  display: grid;
  grid-template-columns: minmax(0, 480px);
}
</style>
