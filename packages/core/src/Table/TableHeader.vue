<script setup lang="ts">
import { provideTableSection } from './tableRowPlacement.js'

defineOptions({ name: 'AstryxTableHeader' })
provideTableSection('header')
</script>

<template>
  <thead class="astryx-table-header">
    <slot />
  </thead>
</template>
