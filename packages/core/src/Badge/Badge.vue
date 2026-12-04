<script setup lang="ts">
import type { VNode } from 'vue'
import type { BadgeProps } from './types.js'
import { computed, useSlots } from 'vue'
import { CUT_TEXT_PAGE_ALIGN_CLASS, cutTextDirection, plainSlotText } from '../utils/textDirection.js'
import '../../styles/badge.css'
import '../../styles/cut-text.css'

defineOptions({
  name: 'Badge',
})

const props = withDefaults(defineProps<BadgeProps>(), {
  variant: 'neutral',
})

defineSlots<{
  default?: () => unknown
  icon?: () => unknown
}>()

const slots = useSlots()

const labelTitle = computed(() => {
  const label = props.label
  if (typeof label === 'number')
    return String(label)
  if (typeof label === 'string' && label.length > 0)
    return label
  return undefined
})

/** 有文字的徽章才跟着文字长高；只有颜色的徽章没有文字要装，尺寸不变。 */
const hasLabel = computed(() => {
  if (slots.default != null)
    return true
  const label = props.label
  return label != null && label !== ''
})

/** 标签自己截短，所以只有一种文字的标签用它自己的方向，截短时保留开头；混排的沿用页面方向。 */
function labelDirection(): { dir?: 'ltr' | 'rtl', class?: string } {
  const dir = slots.default != null
    ? cutTextDirection(plainSlotText(slots.default() as VNode[]))
    : cutTextDirection(props.label)
  return dir == null ? {} : { dir, class: CUT_TEXT_PAGE_ALIGN_CLASS }
}
</script>

<template>
  <span
    class="astryx-badge"
    :class="{ 'astryx-badge--has-label': hasLabel }"
    :data-variant="variant"
    :title="labelTitle"
  >
    <slot name="icon" />
    <span class="astryx-badge__label" v-bind="labelDirection()">
      <slot>{{ label }}</slot>
    </span>
  </span>
</template>
