<script setup lang="ts">
import type { CSSProperties } from 'vue'
import { computed, inject, provide, useAttrs, useTemplateRef } from 'vue'
import { mediaThemeKey, themeContextKey } from './context.js'
import { bridgeSurfaceTokens } from './themeStyle.js'
import '../../styles/media-theme.css'

defineOptions({ name: 'AstryxMediaThemeSurface', inheritAttrs: false })

const props = defineProps<{
  side: 'dark' | 'light' | 'off'
}>()

const attrs = useAttrs()
const root = useTemplateRef<HTMLElement>('root')
const theme = inject(themeContextKey, null)
const side = computed<'dark' | 'light' | 'off'>(() => props.side)

provide(mediaThemeKey, side)

const rootStyle = computed<CSSProperties>(() => {
  const surface = side.value === 'dark'
    ? theme?.value.theme.onDark
    : side.value === 'light'
      ? theme?.value.theme.onLight
      : undefined
  if (!surface)
    return {}
  return bridgeSurfaceTokens(surface)
})

defineExpose({ element: root })
</script>

<template>
  <div
    ref="root"
    class="astryx-media-theme"
    :class="attrs.class"
    :data-astryx-media="side === 'off' ? undefined : side"
    :style="[rootStyle, attrs.style as CSSProperties]"
  >
    <slot />
  </div>
</template>
