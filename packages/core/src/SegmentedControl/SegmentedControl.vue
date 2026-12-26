<script setup lang="ts">
import type { StyleValue } from 'vue'
import type { SegmentedControlEmits, SegmentedControlProps, SegmentedControlSlots } from './types.js'
import { computed, onBeforeUnmount, onMounted, onScopeDispose, onUpdated, provide, shallowRef, useAttrs, useId, useTemplateRef } from 'vue'
import ButtonTooltip from '../Button/ButtonTooltip.vue'
import { invokeNativeEventHandler } from '../Button/eventHandlers.js'
import { useKeyboardHint } from '../composables/useKeyboardHint.js'
import { useSize } from '../SizeContext/SizeContext.js'
import { withholdCallerHandlers } from '../utils/disabledInteraction.js'
import { enclosingToolbar } from '../utils/enclosingToolbar.js'
import { segmentedControlContextKey } from './context.js'
import { useSegmentedSelection } from './useSegmentedSelection.js'
import '../../styles/segmented-control.css'

defineOptions({ name: 'AstryxSegmentedControl', inheritAttrs: false })

const props = withDefaults(defineProps<Omit<SegmentedControlProps, 'modelValue'>>(), {
  layout: 'hug',
  isDisabled: false,
})

const emit = defineEmits<SegmentedControlEmits>()

defineSlots<SegmentedControlSlots>()

// 显式 size > 外层 SizeContext（Toolbar、InputGroup 等）> 'md'。
const size = useSize(() => props.size, 'md')

const model = defineModel<string>({ required: true })

const attrs = useAttrs()
const root = useTemplateRef<HTMLDivElement>('root')
const tooltipId = `astryx-segmented-control-${useId()}-tooltip`
const element = computed(() => root.value ?? null)
const lens = useTemplateRef<HTMLSpanElement>('lens')
const leaving = useTemplateRef<HTMLSpanElement>('leaving')
const selection = useSegmentedSelection(
  { track: root, lens, leaving },
  { value: () => model.value, isEnabled: () => !props.isDisabled },
)

defineExpose({ element })

// =============================================================================
// Selection
// =============================================================================

const showsDisabledMessage = computed(() => props.isDisabled && !!props.disabledMessage?.trim())

function select(value: string): void {
  if (props.isDisabled || value === model.value)
    return

  model.value = value
  emit('change', value)
}

provide(segmentedControlContextKey, {
  value: computed(() => model.value),
  size,
  layout: computed(() => props.layout),
  isDisabled: computed(() => props.isDisabled),
  hasDisabledMessage: showsDisabledMessage,
  disabledReasonId: computed(() => showsDisabledMessage.value ? tooltipId : undefined),
  select,
})

// =============================================================================
// Roving tab stop
// =============================================================================

const ITEM_SELECTOR = '[role="radio"]'

function getItems(): HTMLElement[] {
  const element = root.value

  return element == null ? [] : Array.from(element.querySelectorAll<HTMLElement>(ITEM_SELECTOR))
}

function isItemDisabled(item: HTMLElement): boolean {
  return item.getAttribute('aria-disabled') === 'true'
    || (item as HTMLButtonElement).disabled === true
    || item.hasAttribute('disabled')
}

function setTabIndex(item: HTMLElement, value: 0 | -1): void {
  if (item.getAttribute('tabindex') !== String(value))
    item.setAttribute('tabindex', String(value))
}

/** 分段自己被禁用（不是整个控件被禁用）。 */
function isDisabledOnItsOwn(item: HTMLElement): boolean {
  return item.hasAttribute('data-own-disabled')
}

/**
 * 控件始终有且只有一个 Tab 落脚点：选中的分段，不管它是否被禁用、整个控件是否被禁用；
 * 没有选中的分段时，取第一个没有被自己禁用的分段，再不行取第一个。
 */
function syncTabStops(): void {
  const items = getItems()
  if (items.length === 0)
    return

  const stop = items.find(item => item.getAttribute('aria-checked') === 'true')
    ?? items.find(item => !isDisabledOnItsOwn(item))
    ?? items[0]

  for (const item of items)
    setTabIndex(item, item === stop ? 0 : -1)
}

onMounted(syncTabStops)
onUpdated(syncTabStops)

// =============================================================================
// Keyboard navigation
// =============================================================================

function isRtl(): boolean {
  const element = root.value

  return element != null && typeof window !== 'undefined' && window.getComputedStyle(element).direction === 'rtl'
}

function findEnabledIndex(items: HTMLElement[], start: number, step: 1 | -1, wrap: boolean): number {
  let index = start

  for (let visited = 0; visited < items.length; visited += 1) {
    if (index < 0 || index >= items.length) {
      if (!wrap)
        return -1

      index = (index + items.length) % items.length
    }

    const item = items[index]
    if (item != null && !isItemDisabled(item))
      return index

    index += step
  }

  return -1
}

function focusIndex(items: HTMLElement[], index: number): void {
  const target = items[index]
  if (target == null)
    return

  for (const item of items)
    setTabIndex(item, item === target ? 0 : -1)

  target.focus()
}

const isFocusInToolbar = shallowRef(false)
const hint = useKeyboardHint({
  orientation: computed(() => isFocusInToolbar.value ? 'horizontal' : 'both'),
  isEnabled: () => !props.isDisabled,
})

function isToolbarKey(element: HTMLElement | null, key: string): boolean {
  if (element == null)
    return false
  const owner = enclosingToolbar(element)
  if (owner == null)
    return false
  return owner.getAttribute('aria-orientation') === 'vertical'
    ? key === 'ArrowDown' || key === 'ArrowUp'
    : key === 'ArrowLeft' || key === 'ArrowRight'
}

function handleKeydown(event: KeyboardEvent): void {
  selection.keyPressed()
  hint.onKeyDown(event)
  // A disabled control runs no caller handler but focus and blur.
  if (!props.isDisabled)
    invokeNativeEventHandler(attrs.onKeydown ?? attrs.onKeyDown, event)

  if (event.defaultPrevented || event.ctrlKey || event.metaKey || event.altKey)
    return

  const items = getItems()
  if (items.length === 0)
    return

  const rtl = (event.key === 'ArrowRight' || event.key === 'ArrowLeft') && isRtl()
  const isNext = event.key === (rtl ? 'ArrowLeft' : 'ArrowRight') || event.key === 'ArrowDown'
  const isPrev = event.key === (rtl ? 'ArrowRight' : 'ArrowLeft') || event.key === 'ArrowUp'
  const active = typeof document === 'undefined' ? null : document.activeElement
  const currentIndex = items.findIndex(item => item === active || item.contains(active))
  const inToolbarRow = isToolbarKey(root.value, event.key)
  const wrapsHere = !inToolbarRow
  let targetIndex = -1

  if (isNext) {
    targetIndex = findEnabledIndex(items, currentIndex === -1 ? 0 : currentIndex + 1, 1, wrapsHere)
    if (targetIndex === -1 && inToolbarRow)
      return
  }
  else if (isPrev) {
    targetIndex = findEnabledIndex(items, currentIndex === -1 ? items.length - 1 : currentIndex - 1, -1, wrapsHere)
    if (targetIndex === -1 && inToolbarRow)
      return
  }
  else if (event.key === 'Home') {
    targetIndex = findEnabledIndex(items, 0, 1, false)
  }
  else if (event.key === 'End') {
    targetIndex = findEnabledIndex(items, items.length - 1, -1, false)
  }
  else {
    return
  }

  event.preventDefault()

  if (targetIndex !== -1 && targetIndex !== currentIndex)
    focusIndex(items, targetIndex)
}

// The navigation keys are listened for on the element rather than bound in the
// template: the radiogroup is not itself focusable, so binding a key handler to
// it would advertise a control the user cannot reach.
onMounted(() => root.value?.addEventListener('keydown', handleKeydown))
onBeforeUnmount(() => root.value?.removeEventListener('keydown', handleKeydown))

// =============================================================================
// Focus
// =============================================================================

function matchesFocusVisible(element: HTMLElement): boolean {
  try {
    return element.matches(':focus-visible')
  }
  catch {
    return false
  }
}

function handleFocusIn(event: FocusEvent): void {
  const isInToolbar = event.currentTarget instanceof Element && enclosingToolbar(event.currentTarget) != null
  isFocusInToolbar.value = isInToolbar
  hint.onFocus(event)
  // Focus behavior is not cancelable: a caller's preventDefault() leaves the
  // Tab-stop sync, the disabled-reason tooltip and selection-follows-focus in place.
  invokeNativeEventHandler(attrs.onFocusin ?? attrs.onFocusIn, event)

  syncTabStops()

  if (showsDisabledMessage.value) {
    const target = event.target
    if (target instanceof HTMLElement && matchesFocusVisible(target))
      showTooltip()
  }

  // A press commits through its click, not through the focus it moves.
  // In a toolbar the arrow keys only move focus; Space, Enter or a click selects.
  if (props.isDisabled || isInToolbar || selection.isPressing())
    return

  // Only a move WITHIN the group selects: tabbing in from outside must stay a
  // pure focus move, or traversal alone would rewrite the value.
  if (!(event.currentTarget as Node | null)?.contains(event.relatedTarget as Node | null))
    return

  const focused = (event.target as HTMLElement | null)?.closest<HTMLElement>('[role="radio"][data-value]')

  if (focused == null || focused.getAttribute('aria-disabled') === 'true')
    return

  const next = focused.dataset.value
  if (next != null)
    select(next)
}

function handleFocusOut(event: FocusEvent): void {
  hint.onBlur(event)
  scheduleHideTooltip()
}

// =============================================================================
// Disabled-reason tooltip
// =============================================================================

const TOOLTIP_SHOW_DELAY = 200
const TOOLTIP_HIDE_DELAY = 100
const isTooltipOpen = shallowRef(false)
let showTimer: ReturnType<typeof setTimeout> | undefined
let hideTimer: ReturnType<typeof setTimeout> | undefined

function clearTimers(): void {
  clearTimeout(showTimer)
  clearTimeout(hideTimer)
  showTimer = undefined
  hideTimer = undefined
}

function showTooltip(): void {
  if (!showsDisabledMessage.value)
    return

  clearTimers()
  isTooltipOpen.value = true
}

function hideTooltip(): void {
  clearTimers()
  isTooltipOpen.value = false
}

function scheduleShowTooltip(): void {
  if (!showsDisabledMessage.value)
    return

  clearTimers()
  showTimer = setTimeout(showTooltip, TOOLTIP_SHOW_DELAY)
}

function scheduleHideTooltip(): void {
  if (!showsDisabledMessage.value)
    return

  clearTimers()
  hideTimer = setTimeout(hideTooltip, TOOLTIP_HIDE_DELAY)
}

onScopeDispose(clearTimers)

// =============================================================================
// Attributes
// =============================================================================

const controlledAttrs = new Set([
  'aria-describedby',
  'aria-disabled',
  'aria-label',
  'class',
  'onFocusIn',
  'onFocusin',
  'onKeyDown',
  'onKeydown',
  'role',
  'style',
])

const forwardedAttrs = computed(() => withholdCallerHandlers(Object.fromEntries(
  Object.entries(attrs).filter(([key]) => !controlledAttrs.has(key)),
), !!props.isDisabled))

const rootClass = computed(() => ['astryx-segmented-control', attrs.class])
const rootStyle = computed(() => attrs.style as StyleValue)

const describedBy = computed(() => [
  attrs['aria-describedby'],
  showsDisabledMessage.value ? tooltipId : undefined,
].filter(Boolean).join(' ') || undefined)
</script>

<template>
  <div
    ref="root"
    v-bind="forwardedAttrs"
    :aria-describedby="describedBy"
    :aria-disabled="isDisabled || undefined"
    :aria-label="label"
    :class="rootClass"
    :data-disabled="isDisabled || undefined"
    :data-disabled-message="showsDisabledMessage || undefined"
    :data-layout="layout"
    :data-size="size"
    :data-touch="selection.isTouch.value || undefined"
    :style="rootStyle"
    role="radiogroup"
    @focusin="handleFocusIn"
    @focusout="handleFocusOut"
    @pointerenter="scheduleShowTooltip"
    @pointerleave="scheduleHideTooltip"
  >
    <span
      ref="lens"
      class="astryx-segmented-control__selection"
      aria-hidden="true"
    />
    <span
      ref="leaving"
      class="astryx-segmented-control__selection astryx-segmented-control__selection--leaving"
      aria-hidden="true"
    />
    <slot />
    <component :is="hint.Hint" />
  </div>
  <ButtonTooltip
    v-if="showsDisabledMessage"
    :id="tooltipId"
    :anchor="root"
    :open="isTooltipOpen"
    :text="disabledMessage ?? ''"
    @pointer-enter="clearTimers"
    @pointer-leave="scheduleHideTooltip"
  />
</template>
