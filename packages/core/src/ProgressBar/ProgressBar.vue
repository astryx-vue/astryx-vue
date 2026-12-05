<script setup lang="ts">
import type { CSSProperties } from 'vue'
import type { ProgressBarProps } from './types.js'
import { computed, useAttrs, useId, useTemplateRef } from 'vue'
import { useCoarsePointer } from '../composables/useCoarsePointer.js'
import { useAstryxLocale } from '../locale/context.js'
import { formatPercent } from '../locale/format.js'
import Tooltip from '../Tooltip/Tooltip.vue'
import { reducedMotionPulseVars, useProgressBarTouch } from './progressBarMotion.js'
import '../../styles/progress-bar.css'
import '../../styles/visually-hidden.css'

defineOptions({ name: 'AstryxProgressBar', inheritAttrs: false })
const props = withDefaults(defineProps<ProgressBarProps>(), {
  value: 0,
  min: 0,
  max: 100,
  size: 'md',
  variant: 'accent',
  isLabelHidden: false,
  isDisabled: false,
})
const attrs = useAttrs()
const generatedId = `astryx-progress-bar-${useId()}`
const rootId = computed(() => (attrs.id as string | undefined) ?? generatedId)
const labelId = computed(() => `${rootId.value}-label`)
const descriptionId = computed(() => props.description ? `${rootId.value}-description` : undefined)
function finite(value: number, fallback: number): number {
  return Number.isFinite(value) ? value : fallback
}

const min = computed(() => finite(Number(props.min), 0))
const max = computed(() => finite(Number(props.max), 0))
const value = computed(() => finite(Number(props.value), 0))
const clamped = computed(() => Math.max(min.value, Math.min(max.value, value.value)))
const percentage = computed(() => {
  if (max.value === min.value)
    return 0
  return ((clamped.value - min.value) / (max.value - min.value)) * 100
})
const coarse = useCoarsePointer()
const trackRef = useTemplateRef<HTMLElement>('track')
const hasMarks = computed(() => !props.isIndeterminate && (props.marks?.length ?? 0) > 0)
const touch = useProgressBarTouch(percentage, hasMarks, coarse, trackRef)
const fillShare = computed<CSSProperties>(() => ({
  '--_progress-bar-fill': `${percentage.value}%`,
  ...touch.fillVars.value,
}))
const pulseVars = reducedMotionPulseVars() as CSSProperties
const widthStyle = computed<CSSProperties>(() => ({ width: typeof props.width === 'number' ? `${props.width}px` : props.width }))
const locale = useAstryxLocale()
const showsValue = computed(() => Boolean(props.showValue || props.hasValueLabel))
const displayValue = computed(() => {
  if (props.valueText != null)
    return props.valueText
  if (props.formatValueLabel)
    return props.formatValueLabel(clamped.value, max.value)
  return formatPercent(Math.round(percentage.value), locale.value)
})
const labelledBy = computed(() => [labelId.value, attrs['aria-labelledby']].filter(Boolean).join(' ') || undefined)
const describedBy = computed(() => [descriptionId.value, attrs['aria-describedby']].filter(Boolean).join(' ') || undefined)

const resolvedMarks = computed(() => {
  if (props.isIndeterminate || !props.marks)
    return []
  const span = max.value - min.value
  return props.marks.flatMap((mark, index) => {
    if (!Number.isFinite(mark.value) || !mark.label)
      return []
    const clampedMark = Math.min(max.value, Math.max(min.value, mark.value))
    const pct = span === 0 ? 0 : ((clampedMark - min.value) / span) * 100
    return [{
      key: `${mark.value}:${mark.label}:${index}`,
      label: mark.label,
      pct,
      onFill: percentage.value > 0 && pct <= touch.drawnPercentage.value,
    }]
  })
})
</script>

<template>
  <div
    class="astryx-progress-bar" :class="attrs.class" :style="[widthStyle, attrs.style as CSSProperties]" :data-size="size"
    :data-variant="variant" :data-indeterminate="isIndeterminate || undefined"
    :data-disabled="isDisabled || undefined"
  >
    <div v-if="label && (!isLabelHidden || showsValue)" class="astryx-progress-bar-header">
      <span
        v-if="label"
        :id="labelId"
        class="astryx-progress-bar-label"
        :class="{ 'astryx-visually-hidden': isLabelHidden }"
      >{{ label }}</span>
      <span v-if="showsValue && !isIndeterminate" class="astryx-progress-bar-value" aria-hidden="true">{{ displayValue }}</span>
    </div>
    <span v-else-if="label" :id="labelId" class="astryx-visually-hidden">{{ label }}</span>
    <div class="astryx-progress-bar-rail">
      <div
        ref="track" class="astryx-progress-bar-track" role="progressbar" :aria-labelledby="labelledBy" :aria-describedby="describedBy"
        :aria-valuemin="isIndeterminate ? undefined : min" :aria-valuemax="isIndeterminate ? undefined : max" :aria-valuenow="isIndeterminate ? undefined : clamped" :aria-valuetext="isIndeterminate ? undefined : displayValue"
      >
        <div class="astryx-progress-bar-fill" :data-empty="!isIndeterminate && percentage === 0 ? '' : undefined" :style="isIndeterminate ? pulseVars : fillShare" />
      </div>
      <Tooltip
        v-for="mark in resolvedMarks"
        :key="mark.key"
        class="astryx-progress-bar-mark-anchor"
        :content="mark.label"
        :style="{ insetInlineStart: `${mark.pct}%` }"
      >
        <span
          class="astryx-progress-bar-mark"
          role="img"
          tabindex="0"
          :aria-label="mark.label"
          :data-placement="mark.onFill ? 'fill' : 'track'"
          :data-variant="variant"
        />
      </Tooltip>
    </div>
    <span v-if="description" :id="descriptionId" class="astryx-progress-bar-description">{{ description }}</span>
  </div>
</template>
