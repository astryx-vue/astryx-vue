<script setup lang="ts">
import type { SliderOrientation } from './types.js'
import { computed, shallowRef, useTemplateRef, watch } from 'vue'
import ButtonTooltip from '../Button/ButtonTooltip.vue'
import '../../styles/button.css'

const props = defineProps<{
  id: string
  index: number
  value: number
  min: number
  max: number
  percentage: number
  /** The touch target's insets under a finger (see thumbHitInsets). */
  hitInsets: Record<string, string>
  orientation: SliderOrientation
  labelledBy: string
  describedBy?: string
  valueText?: string
  isInvalid?: boolean
  isDisabled?: boolean
  tooltipText?: string
  dragging: boolean
  /** 有滑块在被拖动（不一定是这一个）。 */
  dragActive?: boolean
  keyboardFocus?: boolean
  extraAttrs?: Record<string, unknown>
}>()
const emit = defineEmits<{
  keydown: [event: KeyboardEvent]
  focus: []
  blur: []
}>()
const thumb = useTemplateRef<HTMLDivElement>('thumb')
const tooltip = useTemplateRef<InstanceType<typeof ButtonTooltip>>('tooltip')
const focused = shallowRef(false)
const hovered = shallowRef(false)
const dismissed = shallowRef(false)
const open = computed(() => !!props.tooltipText && !props.isDisabled && !dismissed.value && (props.dragActive ? props.dragging : focused.value || hovered.value))
// slider.css moves the thumb by its progress, in container units: moving it never lays out.
const style = computed(() => ({ '--_slider-progress': props.percentage / 100, ...props.hitInsets }))
watch(() => props.dragging, () => {
  dismissed.value = false
})
watch(() => [props.percentage, props.tooltipText], () => {
  tooltip.value?.updatePosition()
}, { flush: 'post' })
function keydown(event: KeyboardEvent): void {
  if (event.key === 'Escape')
    dismissed.value = true
  emit('keydown', event)
}
function focus(): void {
  focused.value = true
  dismissed.value = false
  emit('focus')
}
function blur(): void {
  focused.value = false
  emit('blur')
}
function enter(): void {
  hovered.value = true
  dismissed.value = false
}
</script>

<template>
  <!-- A disabled thumb stays focusable with aria-disabled, so keyboard and assistive technology still reach it. -->
  <div
    v-bind="extraAttrs" :id="id" ref="thumb" class="astryx-slider-thumb" role="slider" :style="style" tabindex="0"
    :data-thumb-index="index" :data-dragging="dragging || undefined" :data-keyboard-focus="keyboardFocus || undefined"
    :aria-valuemin="min" :aria-valuemax="max" :aria-valuenow="value"
    :aria-valuetext="valueText" :aria-orientation="orientation" :aria-labelledby="labelledBy" :aria-describedby="describedBy"
    :aria-disabled="isDisabled || undefined" :aria-invalid="isInvalid || undefined"
    @keydown="keydown" @focus="focus" @blur="blur" @pointerenter="enter" @pointerleave="hovered = false"
  />
  <ButtonTooltip v-if="tooltipText" :id="`${id}-tooltip`" ref="tooltip" :anchor="thumb" :open="open" :text="tooltipText" @pointer-enter="hovered = true" @pointer-leave="hovered = false" />
</template>
