<script setup lang="ts">
import type { TabProps, TabSlots } from './types.js'
import {
  computed,
  onMounted,
  onUnmounted,
  ref,
  toRaw,
  useAttrs,
  watch,
} from 'vue'

import { hasSlotContent } from '../composables/internal/slotContent.js'
import { useDevWarning } from '../composables/useDevWarning.js'
import { usePressFeedback } from '../composables/usePressFeedback.js'
import { useLinkComponent } from '../LinkProvider/context.js'
import { isNavigableHref } from '../NavItem/link.js'
import { useTabListContext } from './context.js'
import '../../styles/visually-hidden-utility.css'

defineOptions({ name: 'AstryxTab' })

const props = withDefaults(defineProps<TabProps>(), {
  disabled: false,
  isLabelHidden: false,
})

const slots = defineSlots<TabSlots>()

const context = useTabListContext()
const attrs = useAttrs()
const linkComponent = useLinkComponent()
const rootRef = ref<HTMLElement>()
const isDisabled = computed(() => props.disabled || attrs['aria-disabled'] === true || attrs['aria-disabled'] === 'true')

const isTabsPattern = computed(() => context.isTabsPattern.value)
const isSelected = computed(() => context.value.value === props.value)
// 选中时用 selectedIcon，它没画出内容就退回 icon。在渲染时判断。
function iconSlot(): 'selectedIcon' | 'icon' {
  return isSelected.value && hasSlotContent(slots.selectedIcon) ? 'selectedIcon' : 'icon'
}
const tabIndex = computed(() => (isSelected.value && !props.disabled ? 0 : -1))
const { pressableProps } = usePressFeedback({ hasOverlay: false })
const isLink = computed(() =>
  !isTabsPattern.value && isNavigableHref(props.href, props.disabled),
)
/** 自己的 `as` 优先，其次是 LinkProvider 给的默认链接组件。 */
const customLink = computed(() => props.as ?? linkComponent.value)
const root = computed(() => {
  if (isLink.value)
    return customLink.value == null ? 'a' : toRaw(customLink.value)
  return 'button'
})

const classes = computed(() => [
  'astryx-tab',
  `astryx-tab--size-${context.size.value}`,
  isSelected.value && 'astryx-tab--selected',
  props.disabled && 'astryx-tab--disabled',
  props.isLabelHidden && 'astryx-tab--label-hidden',
])

useDevWarning(
  'Tab',
  '`panelId` only applies under the tabs pattern; give the TabList `role="tablist"` to wire up aria-controls.',
  () => props.panelId != null && !isTabsPattern.value,
)

function handleClick(): void {
  if (props.disabled)
    return
  context.selectTab(props.value)
}

function handleKeydown(event: KeyboardEvent) {
  if (props.disabled)
    return

  const vertical = !isTabsPattern.value
  let direction: 'next' | 'prev' | 'first' | 'last' | null = null
  if (event.key === 'ArrowRight' || (vertical && event.key === 'ArrowDown'))
    direction = 'next'
  else if (event.key === 'ArrowLeft' || (vertical && event.key === 'ArrowUp'))
    direction = 'prev'
  else if (event.key === 'Home')
    direction = 'first'
  else if (event.key === 'End')
    direction = 'last'
  if (direction == null)
    return
  if (context.moveFocus(direction, props.value, event.key) !== false)
    event.preventDefault()
}

onMounted(() => {
  if (!rootRef.value)
    return
  context.registerTab({
    value: props.value,
    disabled: props.disabled,
    el: rootRef.value,
  })
})

onUnmounted(() => {
  context.unregisterTab(props.value)
})

watch(() => props.disabled, (disabled) => {
  if (!rootRef.value)
    return
  context.registerTab({
    value: props.value,
    disabled,
    el: rootRef.value,
  })
})
</script>

<template>
  <component
    :is="root"
    :id="`astryx-tab-${value}`"
    ref="rootRef"
    :type="isLink ? undefined : 'button'"
    :role="isTabsPattern ? 'tab' : undefined"
    :class="classes"
    :href="isLink ? href : undefined"
    :to="isLink && customLink != null ? href : undefined"
    :aria-selected="isTabsPattern ? isSelected : undefined"
    :aria-current="isTabsPattern ? undefined : isSelected ? 'true' : undefined"
    :aria-controls="isTabsPattern ? panelId : undefined"
    :aria-label="isLabelHidden ? label : undefined"
    :tabindex="tabIndex"
    :disabled="isLink ? undefined : disabled"
    :data-disabled="isDisabled ? 'disabled' : undefined"
    :data-selected="isSelected ? 'selected' : undefined"
    :data-tab-value="value"
    v-bind="disabled ? {} : pressableProps"
    @click="handleClick"
    @keydown="handleKeydown"
  >
    <span
      v-if="hasSlotContent($slots[iconSlot()])"
      class="astryx-tab__icon"
      aria-hidden="true"
    >
      <slot :name="iconSlot()" />
    </span>
    <span
      class="astryx-tab__label"
      :class="{ 'astryx-visually-hidden': isLabelHidden }"
    >
      <span class="astryx-tab__label-text"><slot>{{ label }}</slot></span>
      <span
        v-if="!isLabelHidden"
        class="astryx-tab__label-sizer"
        aria-hidden="true"
      ><slot>{{ label }}</slot></span>
    </span>
    <span
      v-if="hasSlotContent($slots.endContent)"
      class="astryx-tab__end"
    >
      <slot name="endContent" />
    </span>
    <span
      class="astryx-tab__indicator astryx-tab-indicator"
      :data-selected="isSelected ? 'selected' : undefined"
      aria-hidden="true"
    />
  </component>
</template>
