<script setup lang="ts">
import type { CSSProperties } from 'vue'
import type { MediaThemeProps } from './types.js'
import { computed, useAttrs, useTemplateRef } from 'vue'
import MediaThemeSurface from './MediaThemeSurface.vue'
import { useAutoMediaMode } from './useAutoMediaMode.js'

defineOptions({ name: 'AstryxMediaTheme', inheritAttrs: false })

const props = withDefaults(defineProps<MediaThemeProps>(), {
  fallback: 'dark',
})

const attrs = useAttrs()
const surface = useTemplateRef<InstanceType<typeof MediaThemeSurface>>('surface')
const root = computed<HTMLElement | null>(() => surface.value?.element ?? null)
const detected = useAutoMediaMode(root, computed(() => props.mode === 'auto'))

const resolved = computed<'dark' | 'light' | 'off'>(() => {
  if (props.mode === 'off')
    return 'off'
  if (props.mode === 'auto')
    return detected.value ?? props.fallback
  return props.mode
})

defineExpose({ element: root })
</script>

<template>
  <MediaThemeSurface
    ref="surface"
    :side="resolved"
    :class="attrs.class"
    :style="attrs.style as CSSProperties"
  >
    <slot />
  </MediaThemeSurface>
</template>
