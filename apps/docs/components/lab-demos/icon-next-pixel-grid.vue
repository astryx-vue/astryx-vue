<script setup lang="ts">
import type { TopoiconPixelGrid } from '@astryx-vue/lab'
import { IconNext, topoiconStarterGlyphs } from '@astryx-vue/lab'

const grids: TopoiconPixelGrid[] = [0, 24, 16, 12, 8]
</script>

<template>
  <div class="lab-demo-row">
    <IconNext
      v-for="grid in grids"
      :key="grid"
      :icon="topoiconStarterGlyphs.house"
      :pixel-grid="grid"
      :label="grid === 0 ? 'House, smooth' : `House on a ${grid}-cell grid`"
      size="lg"
    />
  </div>
</template>
