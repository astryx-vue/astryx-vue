<script setup lang="ts">
import type { DateRange } from '@astryx-vue/core/DateRangeInput'
import { DateRangeInput } from '@astryx-vue/core/DateRangeInput'
import { shallowRef } from 'vue'

const range = shallowRef<DateRange | null>({ start: '2026-03-02', end: '2026-03-09' })
const presets = [
  { label: 'First week', getRange: () => ({ start: '2026-03-02', end: '2026-03-08' }) },
  { label: 'Second week', getRange: () => ({ start: '2026-03-09', end: '2026-03-15' }) },
  { label: 'Whole month', getRange: () => ({ start: '2026-03-01', end: '2026-03-31' }) },
]
</script>

<template>
  <div style="width: 240px; max-width: 100%">
    <DateRangeInput
      v-model="range"
      label="Stay"
      description="Opens a sheet of scrolling months. Apply saves the range."
      presentation="bottom-sheet"
      :presets="presets"
    />
  </div>
</template>
