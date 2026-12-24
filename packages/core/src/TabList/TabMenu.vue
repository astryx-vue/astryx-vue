<script setup lang="ts">
import type { TabMenuProps } from './types.js'
import { computed, nextTick, onMounted, onUnmounted, ref, useAttrs, useId, watch } from 'vue'
import { useDismiss } from '../composables/useDismiss.js'
import { useListFocus } from '../composables/useListFocus.js'
import { useMenuPress } from '../composables/useMenuPress.js'
import { useOverflow } from '../composables/useOverflow.js'
import { takeMenuActivationKey } from '../DropdownMenu/menuItemRoles.js'
import Icon from '../Icon/Icon.vue'
import { holdMenuTouchOutside } from '../layer/inputHold.js'
import { usePositionedLayer } from '../layer/usePositionedLayer.js'
import { useTabListContext } from './context.js'
import '../../styles/tab-list.css'
import '../../styles/layer.css'
import '../../styles/tab-menu.css'

// 触发器有多个根节点，属性不会自动落到按钮上，这里显式转发。
defineOptions({ name: 'AstryxTabMenu', inheritAttrs: false })
const props = defineProps<TabMenuProps>()
const attrs = useAttrs()

/** 按钮自己的行为属性由组件决定，调用方传进来的同名值不覆盖它们。 */
const RESERVED_TRIGGER_ATTRS = new Set([
  'id',
  'type',
  'role',
  'tabindex',
  'aria-controls',
  'aria-current',
  'aria-expanded',
  'aria-haspopup',
  'aria-selected',
  'onClick',
  'onKeydown',
])

const triggerAttrs = computed(() => Object.fromEntries(
  Object.entries(attrs).filter(([name]) => !RESERVED_TRIGGER_ATTRS.has(name)),
))

const context = useTabListContext()
const uid = useId()
const stopValue = `tab-menu:${uid}`
const menuId = `astryx-tab-menu-${uid}`

const anchorRef = ref<HTMLButtonElement | null>(null)
const surfaceRef = ref<HTMLElement | null>(null)
const isOpen = ref(false)
const placement = computed(() => 'below' as const)
const alignment = computed(() => 'start' as const)

const selectedOption = computed(() => props.options.find(option => option.value === context.value.value))
const triggerLabel = computed(() => selectedOption.value?.label ?? props.label)
const hasSelectedOption = computed(() => selectedOption.value != null)
const sizeClass = computed(() => `astryx-tab-menu--size-${context.size.value}`)

const { position, teleportTarget, detach } = usePositionedLayer({
  alignment,
  anchor: anchorRef,
  gap: 0,
  isOpen,
  layer: surfaceRef,
  placement,
})

const listFocus = useListFocus({
  hasRovingTabIndex: true,
  itemSelector: '[role="menuitemradio"]',
  onEscape: () => {
    isOpen.value = false
  },
})

// 按住滑过各个选项，松开时选中松开处那一个，高亮跟着指针；鼠标在菜单外松开就关掉菜单。
const menuPress = useMenuPress({
  menuRef: surfaceRef,
  itemSelector: '[role="menuitemradio"]:not([aria-disabled="true"])',
  onDismiss: () => {
    isOpen.value = false
  },
})
const hasOverflow = useOverflow(surfaceRef, isOpen)

useDismiss({
  container: surfaceRef,
  isEnabled: isOpen,
  onDismiss: () => {
    isOpen.value = false
  },
  trigger: anchorRef,
})

watch([isOpen, surfaceRef], ([open, surface], _, onCleanup) => {
  if (!open || surface == null)
    return
  onCleanup(holdMenuTouchOutside(surface, anchorRef.value, () => {
    isOpen.value = false
  }))
}, { flush: 'post' })

function register(): void {
  if (anchorRef.value == null)
    return
  context.registerTab({
    disabled: false,
    el: anchorRef.value,
    selectsOnFocus: false,
    value: stopValue,
  })
}

/** 先切换菜单，再交给调用方的 click：两边都拿到事件，谁也不能吞掉对方。 */
function onTriggerClick(event: MouseEvent): void {
  toggle()
  const handler = attrs.onClick
  if (Array.isArray(handler))
    handler.forEach(callback => callback(event))
  else if (typeof handler === 'function')
    handler(event)
}

function toggle(): void {
  isOpen.value = !isOpen.value
}

function select(value: string): void {
  context.selectTab(value)
  isOpen.value = false
}

function onTriggerKeyDown(event: KeyboardEvent): void {
  if (isOpen.value)
    return
  switch (event.key) {
    case 'ArrowRight':
    case 'ArrowDown':
      event.preventDefault()
      context.moveFocus('next', stopValue)
      break
    case 'ArrowLeft':
    case 'ArrowUp':
      event.preventDefault()
      context.moveFocus('prev', stopValue)
      break
    case 'Home':
      event.preventDefault()
      context.moveFocus('first', stopValue)
      break
    case 'End':
      event.preventDefault()
      context.moveFocus('last', stopValue)
      break
  }
}

function onMenuKeyDown(event: KeyboardEvent): void {
  if (event.key === 'Tab') {
    isOpen.value = false
    return
  }
  listFocus.handleKeyDown(event)
}

function onItemKeyDown(event: KeyboardEvent, value: string): void {
  if (event.key !== 'Enter' && event.key !== ' ')
    return
  if (takeMenuActivationKey(event))
    select(value)
}

watch(surfaceRef, (element) => {
  listFocus.listRef.value = element
}, { immediate: true })

watch(isOpen, async (open) => {
  if (!open) {
    const shouldRestore = surfaceRef.value?.contains(document.activeElement) ?? false
    await nextTick()
    if (shouldRestore)
      anchorRef.value?.focus()
    return
  }
  await nextTick()
  listFocus.focusFirst()
})

onMounted(register)
onUnmounted(() => {
  context.unregisterTab(stopValue)
  detach()
})
</script>

<template>
  <button
    v-bind="triggerAttrs"
    :id="`astryx-tab-menu-trigger-${uid}`"
    ref="anchorRef"
    type="button"
    class="astryx-tab-menu"
    :class="[sizeClass, hasSelectedOption && 'astryx-tab-menu--selected']"
    data-tab-menu=""
    :aria-controls="menuId"
    :aria-current="!context.isTabsPattern.value && hasSelectedOption ? 'true' : undefined"
    :aria-selected="context.isTabsPattern.value ? hasSelectedOption : undefined"
    aria-haspopup="menu"
    :aria-expanded="isOpen"
    :role="context.isTabsPattern.value ? 'tab' : undefined"
    :tabindex="hasSelectedOption ? 0 : -1"
    @click="onTriggerClick"
    @keydown="onTriggerKeyDown"
  >
    <span class="astryx-tab__label">{{ triggerLabel }}</span>
    <Icon
      class="astryx-tab-menu-chevron"
      :data-state="isOpen ? 'expanded' : 'collapsed'"
      color="inherit"
      icon="chevronDown"
      size="sm"
    />
    <!-- 下划线一直挂着，选中项进出菜单时和标签的下划线一样交叉淡化。 -->
    <span
      class="astryx-tab__indicator astryx-tab-indicator"
      :data-selected="hasSelectedOption ? 'selected' : undefined"
      aria-hidden="true"
    />
  </button>
  <Teleport :to="teleportTarget">
    <div
      v-if="isOpen"
      :id="menuId"
      ref="surfaceRef"
      class="astryx-tab-menu-dropdown"
      role="menu"
      tabindex="-1"
      :aria-label="label"
      :data-overflow="hasOverflow || undefined"
      :style="{ top: `${position.top}px`, left: `${position.left}px` }"
      v-bind="menuPress.menuProps"
      @keydown="onMenuKeyDown"
      @focusin="listFocus.handleFocus"
    >
      <span class="astryx-tab-menu-heading" role="presentation">{{ label }}</span>
      <div
        v-for="option in options"
        :key="option.value"
        class="astryx-tab-menu-item"
        :data-selected="option.value === context.value.value || undefined"
        role="menuitemradio"
        :aria-checked="option.value === context.value.value"
        tabindex="-1"
        @click="select(option.value)"
        @keydown="onItemKeyDown($event, option.value)"
      >
        <span class="astryx-tab-menu-item-label">
          <span v-if="option.iconClass" class="astryx-tab-menu-icon" :class="option.iconClass" />
          {{ option.label }}
        </span>
        <Icon v-if="option.value === context.value.value" color="accent" icon="check" size="sm" />
      </div>
    </div>
  </Teleport>
</template>
