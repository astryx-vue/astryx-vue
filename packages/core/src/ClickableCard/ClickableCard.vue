<script setup lang="ts">
import type { ClickableCardEmits, ClickableCardProps, ClickableCardSlots } from './types.js'
import { computed, mergeProps, useAttrs, useTemplateRef } from 'vue'
import Card from '../Card/Card.vue'
import { useClickableContainer } from '../composables/useClickableContainer.js'
import { usePressFeedback } from '../composables/usePressFeedback.js'
import { disabledInteractionProps } from '../utils/disabledInteraction.js'
import VisuallyHidden from '../VisuallyHidden/VisuallyHidden.vue'
import '../../styles/clickable-card.css'

defineOptions({ name: 'AstryxClickableCard', inheritAttrs: false })

const props = withDefaults(defineProps<ClickableCardProps>(), {
  elevation: 'none',
  isDisabled: false,
  variant: 'default',
})

const emit = defineEmits<ClickableCardEmits>()
defineSlots<ClickableCardSlots>()

/**
 * 读屏在获得焦点的元素上读当前、展开、按下状态和描述。那个元素是隐藏的链接或按钮，卡片根没有角色，
 * 所以这几个 ARIA 属性交给隐藏控件，其余属性照常落在卡片根上。
 */
const CONTROL_ARIA = new Set(['aria-current', 'aria-describedby', 'aria-expanded', 'aria-pressed'])
const attrs = useAttrs()
const rootAttrs = computed(() => Object.fromEntries(Object.entries(attrs).filter(([key]) => !CONTROL_ARIA.has(key))))
const controlAria = computed(() => Object.fromEntries(Object.entries(attrs).filter(([key]) => CONTROL_ARIA.has(key))))

const cardRef = useTemplateRef<{ element: HTMLElement | null }>('card')
const interactiveRef = useTemplateRef<{ element: HTMLElement | null }>('interactive')
const containerRef = computed(() => cardRef.value?.element ?? null)
const controlRef = computed(() => interactiveRef.value?.element ?? null)

/** 卡片里放着别的控件：手指按在它们上面时卡片不亮。 */
const { pressableProps, pressActionProps } = usePressFeedback({ hasOverlay: false, isContainer: true })
/** 禁用时不再用原生 disabled 或 tabIndex=-1，改用可聚焦的 aria-disabled 加共用事件守卫。 */
const disabledInteraction = computed(() => props.isDisabled ? disabledInteractionProps() : undefined)

/** 卡片根上的属性：调用方给的（除了交给隐藏控件的 ARIA）加上按压反馈，同名监听器两边都跑。 */
const surfaceAttrs = computed(() => mergeProps(rootAttrs.value, props.isDisabled ? {} : pressableProps))

const handlers = useClickableContainer({
  containerRef,
  interactiveRef: controlRef,
  get disabled() {
    return props.isDisabled
  },
  get href() {
    return props.href
  },
  get target() {
    return props.target
  },
  onClick(event) {
    emit('click', event)
  },
})

function onSurfaceClick(event: MouseEvent): void {
  if (props.isDisabled)
    return
  handlers.onClick(event)
}

function onSurfaceMouseUp(event: MouseEvent): void {
  if (props.isDisabled)
    return
  handlers.onMouseUp(event)
}

function onInteractiveClick(event: MouseEvent): void {
  if (props.isDisabled) {
    event.preventDefault()
    event.stopPropagation()
    return
  }
  emit('click', event)
}
</script>

<template>
  <Card
    ref="card"
    class="astryx-clickable-card"
    :data-disabled="isDisabled || undefined"
    :elevation="elevation"
    :height="height"
    :max-width="maxWidth"
    :padding="padding"
    :variant="variant"
    :width="width"
    v-bind="surfaceAttrs"
    @click="onSurfaceClick"
    @mouseup="onSurfaceMouseUp"
  >
    <VisuallyHidden
      v-if="href"
      ref="interactive"
      as="a"
      :aria-disabled="isDisabled || undefined"
      :aria-label="label"
      :href="isDisabled ? undefined : href"
      :role="isDisabled ? 'link' : undefined"
      :tabindex="0"
      :target="isDisabled ? undefined : target"
      data-astryx-focus-owner=""
      v-bind="{ ...controlAria, ...disabledInteraction, ...pressActionProps }"
    />
    <VisuallyHidden
      v-else
      ref="interactive"
      as="button"
      :aria-label="label"
      :aria-disabled="isDisabled || undefined"
      type="button"
      data-astryx-focus-owner=""
      v-bind="{ ...controlAria, ...disabledInteraction, ...pressActionProps }"
      @click="onInteractiveClick"
    />
    <slot />
  </Card>
</template>
