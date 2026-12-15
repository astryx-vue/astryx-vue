<script setup lang="ts">
import { IconNext, topoiconStarterGlyphs } from '@astryx-vue/lab'

const weights = [300, 400, 500, 600, 700]
</script>

<template>
  <div class="lab-demo-row">
    <IconNext
      v-for="weight in weights"
      :key="weight"
      :icon="topoiconStarterGlyphs.bell"
      :weight="weight"
      :label="`Bell, weight ${weight}`"
      size="lg"
    />
  </div>
</template>
