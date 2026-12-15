<script setup lang="ts">
import { provideTableSection } from './tableRowPlacement.js'

defineOptions({ name: 'AstryxTableFooter' })
provideTableSection('footer')
</script>

<template>
  <tfoot class="astryx-table-footer">
    <slot />
  </tfoot>
</template>
