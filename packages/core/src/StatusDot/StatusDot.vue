<script setup lang="ts">
import type { StatusDotProps } from './types.js'
import { computed, defineComponent, onMounted, ref, toRaw, useSlots, useTemplateRef } from 'vue'
import Tooltip from '../Tooltip/Tooltip.vue'
import VisuallyHidden from '../VisuallyHidden/VisuallyHidden.vue'

import '../../styles/status-dot.css'

defineOptions({ name: 'AstryxStatusDot' })

const props = withDefaults(defineProps<StatusDotProps>(), {
  variant: 'neutral',
  isPulsing: false,
})

defineSlots<{
  /** Optional icon rendered centered inside the dot. */
  icon?: () => unknown
}>()

const INTERACTIVE_HOST_SELECTOR = [
  'button',
  'a[href]',
  '[role="button"]',
  '[role="link"]',
  '[role="tab"]',
  '[role="menuitem"]',
  '[role="menuitemcheckbox"]',
  '[role="menuitemradio"]',
  '[role="option"]',
  '[role="treeitem"]',
  '[role="gridcell"]',
].join(',')

/** Renders the child as-is, so the dot keeps its own root element. */
const Passthrough = defineComponent({
  setup(_props, { slots }) {
    return () => slots.default?.()
  },
})

const slots = useSlots()
const dotEl = useTemplateRef<HTMLSpanElement>('dot')
const isInsideHost = ref(false)
onMounted(() => {
  const parent = dotEl.value?.parentElement
  isInsideHost.value = parent?.closest(INTERACTIVE_HOST_SELECTOR) != null
})

const icon = computed(() => props.icon ? toRaw(props.icon) : undefined)
const showsIcon = computed(() => Boolean(slots.icon) || icon.value != null)
const hasTooltip = computed(() => Boolean(props.tooltip))
// 独立带 tooltip 的圆点自己成为焦点停靠点（键盘可达、点击穿透容器）；
// 在控件内部时不额外增加焦点停靠点，并把 tooltip 文本并入控件可访问名称。
const isFocusStop = computed(() => hasTooltip.value && !isInsideHost.value)
const showHostedName = computed(() => hasTooltip.value && isInsideHost.value && props.tooltip !== props.label)
const wrapper = computed(() => (hasTooltip.value ? Tooltip : Passthrough))
const wrapperProps = computed(() => {
  if (!hasTooltip.value)
    return {}
  return isInsideHost.value
    ? { content: props.tooltip, focusTrigger: 'never' as const, touchTrigger: 'none' as const }
    : { content: props.tooltip }
})
</script>

<template>
  <component
    :is="wrapper"
    v-bind="wrapperProps"
  >
    <span
      ref="dot"
      class="astryx-status-dot"
      :class="{
        'astryx-status-dot--pulsing': isPulsing,
        'astryx-status-dot--hosted': hasTooltip && isInsideHost,
      }"
      :data-variant="variant"
      role="img"
      :aria-label="label"
      :tabindex="isFocusStop ? 0 : undefined"
    >
      <span
        v-if="showsIcon"
        class="astryx-status-dot__icon"
        aria-hidden="true"
      >
        <slot name="icon">
          <component :is="icon" v-if="icon" />
        </slot>
      </span>
    </span>
  </component>
  <VisuallyHidden v-if="showHostedName">
    {{ tooltip }}
  </VisuallyHidden>
</template>
