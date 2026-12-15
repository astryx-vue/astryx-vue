<script setup lang="ts">
import type { TopoiconVariant } from '@astryx-vue/lab'
import { IconNext, topoiconStarterGlyphs } from '@astryx-vue/lab'

const variants: TopoiconVariant[] = ['outline', 'filled', 'duotone']
const names = ['heart', 'star', 'folder', 'message-circle']
</script>

<template>
  <div class="lab-demo-row">
    <template v-for="variant in variants" :key="variant">
      <IconNext
        v-for="name in names"
        :key="`${variant}-${name}`"
        :icon="topoiconStarterGlyphs[name]"
        :variant="variant"
        :label="`${name}, ${variant}`"
        size="lg"
        color="accent"
      />
    </template>
  </div>
</template>
