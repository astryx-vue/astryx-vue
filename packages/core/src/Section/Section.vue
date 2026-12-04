<script setup lang="ts">
import type { CSSProperties, StyleValue } from 'vue'
import type { SectionProps, SectionSlots } from './types.js'
import { computed, useAttrs, useTemplateRef } from 'vue'
import { sizingStyle, spacingEdgeVars } from '../Layout/size.js'
import '../../styles/section.css'

defineOptions({
  name: 'AstryxSection',
  inheritAttrs: false,
})

const props = withDefaults(defineProps<SectionProps>(), {
  variant: 'section',
})

defineSlots<SectionSlots>()

const attrs = useAttrs()
const root = useTemplateRef<HTMLDivElement>('root')

defineExpose({ element: root })

const forwardedAttrs = computed(() => Object.fromEntries(
  Object.entries(attrs).filter(([key]) => key !== 'class' && key !== 'style'),
))

/** 有 minHeight 时，外层变成纵向弹性容器，上色的内层撑满外层达到的高度。 */
const rootClass = computed(() => ['astryx-section', { 'astryx-section--fills-min-height': props.minHeight != null }, attrs.class])

const rootStyle = computed<StyleValue>(() => [
  attrs.style as StyleValue,
  sizingStyle(props),
])

const innerStyle = computed<CSSProperties>(() => spacingEdgeVars('--_section', props))

function hasDivider(edge: 'top' | 'bottom' | 'start' | 'end'): true | undefined {
  return props.dividers?.includes(edge) ? true : undefined
}
</script>

<template>
  <div
    ref="root"
    v-bind="forwardedAttrs"
    :class="rootClass"
    :style="rootStyle"
  >
    <div
      class="astryx-section__inner"
      :data-variant="variant"
      :data-divider-top="hasDivider('top')"
      :data-divider-bottom="hasDivider('bottom')"
      :data-divider-start="hasDivider('start')"
      :data-divider-end="hasDivider('end')"
      :style="innerStyle"
    >
      <slot />
    </div>
  </div>
</template>
