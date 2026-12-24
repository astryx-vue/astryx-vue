<script setup lang="ts">
import type { CSSProperties } from 'vue'
import type { SpinnerProps, SpinnerSize } from './types.js'
import { computed, inject, useAttrs, useId, useSlots, useTemplateRef } from 'vue'
import { useAnnounceRenderedText } from '../composables/internal/announceRenderedText.js'
import { useComponentMessages } from '../locale/context.js'
import { spinnerMessages } from '../locale/messages/spinner.js'
import { registerSpinnerGeometry } from './spinnerGeometry.js'
import { spinnerOwnerKey } from './SpinnerOwnerContext.js'
import SpinnerRing from './SpinnerRing.vue'
import '../../styles/spinner.css'

defineOptions({ name: 'AstryxSpinner', inheritAttrs: false })

const props = withDefaults(defineProps<SpinnerProps>(), {
  size: 'md',
  shade: 'default',
})

const RING = {
  sm: { diameter: 10, stroke: 2 },
  md: { diameter: 14, stroke: 3 },
  lg: { diameter: 18, stroke: 3 },
  xl: { diameter: 28, stroke: 4 },
} as const satisfies Record<SpinnerSize, { diameter: number, stroke: number }>

const ARC_FRACTION = 0.375

registerSpinnerGeometry()

const attrs = useAttrs()
const slots = useSlots()
const messages = useComponentMessages({ spinner: spinnerMessages })
const labelId = `astryx-spinner-label-${useId()}`

function hasText(value: unknown): value is string {
  return typeof value === 'string' && value.trim() !== ''
}

// 空标签（null、undefined、布尔值、空串或纯空白串）视为没有标签。
const hasLabel = computed(() => {
  if (slots.label)
    return true
  const label: unknown = props.label
  if (label == null || typeof label === 'boolean')
    return false
  return typeof label !== 'string' || hasText(label)
})
// 空串或只有空白的名字等于没给，按顺序轮到下一个来源。
const ariaLabel = computed(() => (hasText(attrs['aria-label']) ? attrs['aria-label'] : undefined))
const callerLabelledBy = computed(() => (hasText(attrs['aria-labelledby']) ? attrs['aria-labelledby'] : undefined))
const stringLabel = computed(() => (hasText(props.label) ? props.label : undefined))
// 名称优先级：调用方 aria-labelledby -> 含文本的 aria-label -> 含文本的字符串 label -> 本地化默认「Loading」。
const resolvedName = computed(() => ariaLabel.value ?? stringLabel.value ?? messages.value.spinner.loading)
// 字符串标签充当 progressbar 名称时，对辅助技术隐藏可见副本，避免 Chromium 重复播报。
const isNamedByLabel = computed(() =>
  stringLabel.value != null && ariaLabel.value == null && callerLabelledBy.value == null,
)
// 调用方写了别的角色（比如 img）就照它来，并且保持安静；默认是 progressbar。
const ringRole = computed(() => (attrs.role as string | undefined) ?? 'progressbar')
const rootAttrs = computed(() => Object.fromEntries(
  Object.entries(attrs).filter(([key]) => key !== 'aria-label' && key !== 'style' && key !== 'role'),
))

// 只有独立的加载圈自己播报：拥有任务的核心组件通过 spinnerOwnerKey 让它安静，
// 应用代码用 aria-hidden；调用方写了 progressbar 以外的角色也保持安静。
const isComposedInOwner = inject(spinnerOwnerKey, false)
const ringEl = useTemplateRef<HTMLElement>('ring')
function announces() {
  if (isComposedInOwner || ringRole.value !== 'progressbar')
    return false
  if (attrs['aria-hidden'] === true || attrs['aria-hidden'] === 'true')
    return false
  return ringEl.value?.closest('[aria-hidden="true"]') == null
}
useAnnounceRenderedText(ringEl, announces, { skipFirstRender: true, fallbackText: resolvedName })
const geometry = computed(() => RING[props.size])
const frameSize = computed(() => geometry.value.diameter + geometry.value.stroke * 2)
const arcLength = computed(() => Math.PI * geometry.value.diameter * ARC_FRACTION)
const gapLength = computed(() => Math.PI * geometry.value.diameter - arcLength.value)
const boxStyle = computed<CSSProperties>(() => ({
  width: `var(--_spinner-box-size, ${frameSize.value}px)`,
  height: `var(--_spinner-box-size, ${frameSize.value}px)`,
}))
const callerStyle = computed(() => attrs.style as CSSProperties | undefined)
const rootStyle = computed(() => [callerStyle.value, hasLabel.value ? undefined : boxStyle.value])
</script>

<template>
  <div
    v-if="hasLabel"
    v-bind="rootAttrs"
    ref="ring"
    class="astryx-spinner astryx-spinner-group"
    :role="ringRole"
    :aria-label="resolvedName"
    :data-size="size"
    :data-shade="shade"
    :style="callerStyle"
  >
    <span
      class="astryx-spinner-box"
      :style="boxStyle"
    >
      <SpinnerRing :frame-size="frameSize" :diameter="geometry.diameter" :stroke="geometry.stroke" :arc-length="arcLength" :gap-length="gapLength" />
    </span>
    <span
      :id="labelId"
      class="astryx-spinner-label"
      :aria-hidden="isNamedByLabel || undefined"
    >
      <slot name="label">{{ label }}</slot>
    </span>
  </div>
  <span
    v-else
    v-bind="rootAttrs"
    ref="ring"
    class="astryx-spinner astryx-spinner-box"
    :role="ringRole"
    :data-size="size"
    :data-shade="shade"
    :aria-label="resolvedName"
    :style="rootStyle"
  >
    <SpinnerRing :frame-size="frameSize" :diameter="geometry.diameter" :stroke="geometry.stroke" :arc-length="arcLength" :gap-length="gapLength" />
  </span>
</template>
