<script setup lang="ts">
import type { Component, ComponentPublicInstance, CSSProperties, FunctionalComponent, StyleValue } from 'vue'
import type { ItemProps, ItemSlots } from './types.js'
import { computed, h, provide, toRaw, toValue, useAttrs, useId, useSlots, useTemplateRef } from 'vue'
import { useFocusAcrossSwap } from '../composables/internal/focusAcrossSwap.js'
import { labelledControl } from '../composables/internal/interactiveAncestor.js'
import { PRESS_CONTAINER_NATIVE } from '../composables/internal/pressSurface.js'
import { useInteractiveRole } from '../composables/useInteractiveRole.js'
import { usePressFeedback } from '../composables/usePressFeedback.js'
import { isInLayerSurface, isLayerSurface } from '../layer/layerSurfacePress.js'
import { readLayerScoped } from '../layer/scopedProvide.js'
import { useLinkComponent } from '../LinkProvider/context.js'
import SwipeActionsLayer from '../Swipe/SwipeActionsLayer.vue'
import { isCoarsePointer } from '../utils/coarsePointer.js'
import { disabledInteractionProps } from '../utils/disabledInteraction.js'
import { isSafeUrl } from '../utils/safeUrl.js'
import { itemDescriptionContextKey, itemListRowKey } from './context.js'
import { useItemSlotsFromWrapper } from './itemSlots.js'
import { useItemSwipeHost } from './itemSwipe.js'
import { useDelegatedControl } from './useDelegatedControl.js'
import '../../styles/list.css'

defineOptions({ name: 'AstryxItem', inheritAttrs: false })

const props = withDefaults(defineProps<ItemProps>(), {
  as: 'div',
  align: 'center',
  density: 'balanced',
  layout: 'stacked',
  isDisabled: false,
  isHighlighted: false,
  isSelected: false,
})

defineSlots<ItemSlots>()

const linkComponent = useLinkComponent()

const ARIA_SELECTED_ROLES = new Set(['option', 'tab', 'row', 'gridcell', 'columnheader', 'rowheader', 'treeitem'])

const NATIVE_CONTROL_SELECTOR = 'button, a, input, select, textarea'

const INTERACTIVE_SELECTOR = [
  'button',
  'a',
  'input',
  'select',
  'textarea',
  '[role="button"]',
  '[role="link"]',
  '[role="checkbox"]',
  '[role="radio"]',
  '[role="switch"]',
  '[role="tab"]',
  '[role="menuitem"]',
  '[role="option"]',
  '[role="combobox"]',
  '[role="listbox"]',
  '[role="slider"]',
  '[role="spinbutton"]',
].join(',')

const CONTROLLED_ATTRS = new Set([
  'class',
  'style',
  'role',
  'aria-current',
  'aria-disabled',
  'aria-selected',
])

const attrs = useAttrs()
const slots = useSlots()
const root = useTemplateRef<ComponentPublicInstance | HTMLElement>('root')

function isRenderable(value: ItemProps['label']): boolean {
  return value != null && value !== ''
}

/** 点在表单控件的 label 上，浏览器会把点击送给那个控件，这次按压归控件，不归行。 */
function isInteractiveElement(element: Element): boolean {
  return (element.matches(INTERACTIVE_SELECTOR) && !element.matches('[aria-readonly="true"]'))
    || labelledControl(element) != null
}

/** `target` 到 `row` 之间有给表单控件命名的 label。 */
function isInControlLabel(target: Element, row: Element): boolean {
  for (let node: Element | null = target; node != null && node !== row; node = node.parentElement) {
    if (labelledControl(node) != null)
      return true
  }
  return false
}

function toElement(value: ComponentPublicInstance | HTMLElement | null): HTMLElement | null {
  if (value == null)
    return null

  if (value instanceof HTMLElement)
    return value

  return value.$el instanceof HTMLElement ? value.$el : null
}

const element = computed<HTMLElement | null>(() => toElement(root.value))

const descriptionIdBase = `astryx-item-description-${useId()}`
const hasDescription = computed(() => slots.description != null || isRenderable(props.description))
const hasLabel = computed(() => slots.label != null || isRenderable(props.label))
// 包着这一行的 ListItem 可以给行末加一个子元素（重排手柄），也可以要求标签带 id 好让别人借它命名。
const { edgeControl, shownLabelId } = useItemSlotsFromWrapper(`astryx-item-label-${useId()}`, hasLabel)
const leading = computed(() => (edgeControl.value?.edge === 'start' ? edgeControl.value.render : null))
const trailing = computed(() => (edgeControl.value?.edge === 'end' ? edgeControl.value.render : null))

const listRow = readLayerScoped(itemListRowKey)
const isListRow = listRow != null
provide(itemListRowKey, null)
provide(itemDescriptionContextKey, computed(() => (hasDescription.value ? descriptionIdBase : null)))

const role = computed(() => attrs.role as string | undefined)
const hasParentRole = computed(() => role.value != null)
const allowsAriaSelected = computed(() => role.value != null && ARIA_SELECTED_ROLES.has(role.value))

const ariaCurrent = computed(() =>
  attrs['aria-current'] ?? (props.isSelected && !allowsAriaSelected.value ? true : undefined),
)

const isDelegate = computed(() => props.interactiveRef != null)
/** `javascript:` 这类地址不交给浏览器，行也就不是链接。 */
const safeHref = computed(() => {
  const href = props.href
  return href != null && href !== '' && isSafeUrl(href) ? href : undefined
})
const isInteractive = computed(() => props.onClick != null || safeHref.value != null || isDelegate.value)
/** 链接内容用的根组件：`as` 写了组件就用它，否则用 LinkProvider 给的默认值。 */
/**
 * 读屏器在拿到焦点的元素上念「当前」标记。可点的行里那是行自己的按钮、链接，
 * 或它转发点击的控件；根元素自己拿焦点的行（带父级角色）把标记留在根上。
 */
const currentOnFocusTarget = computed(() =>
  !hasParentRole.value && (isDelegate.value || safeHref.value != null || props.onClick != null),
)
/** 控件上不写 `false`。 */
const controlCurrent = computed(() => {
  const value = ariaCurrent.value
  return value === false || value === 'false' ? undefined : value
})
const customLink = computed(() => (typeof props.as === 'string' ? linkComponent.value : props.as))
const isLinkContent = computed(() => safeHref.value != null && customLink.value != null)
const { pressActionProps } = usePressFeedback({ hasOverlay: false, isContainer: true })
const pressable = computed(() => isInteractive.value && !props.isDisabled)
/**
 * 行自己有动作（点击、链接、或把点击转给嵌套控件）时，它是可按容器：
 * 手指按在行里别的控件上，那一下不执行行的动作，行就不亮。带父级角色的行（选项、菜单项）整行就是动作。
 */
const isPressContainer = computed(() => pressable.value && (isDelegate.value || !hasParentRole.value))
/** 行自己的点击把原生控件（含只读输入框）都算作别的控件，按压跟着点击走；转发模式的行只看可交互控件。 */
const pressContainerMark = computed(() => isPressContainer.value ? (isDelegate.value ? '' : PRESS_CONTAINER_NATIVE) : undefined)

const resolvedTarget = computed(() => props.target)
const resolvedRel = computed(() => {
  const tokens = new Set((props.rel ?? '').split(/\s+/).filter(Boolean))

  if (resolvedTarget.value === '_blank') {
    tokens.add('noopener')
    tokens.add('noreferrer')
  }

  return tokens.size > 0 ? [...tokens].join(' ') : undefined
})

const isInline = computed(() => props.layout === 'inline' && hasDescription.value)

function clampClass(lines: number): string | undefined {
  if (lines === 1)
    return 'astryx-item__ellipsis'

  return lines > 1 ? 'astryx-item__clamp' : undefined
}

function clampStyle(lines: number): CSSProperties | undefined {
  return lines > 1 ? { '--astryx-item-clamp-lines': String(lines) } as CSSProperties : undefined
}

const labelClamp = computed(() => props.labelLines ?? (typeof props.label === 'string' ? 1 : 0))
const descriptionClamp = computed(() => {
  if (props.descriptionLines != null)
    return props.descriptionLines

  return typeof props.description === 'string' || isInline.value ? 1 : 0
})

const labelClasses = computed(() => clampClass(labelClamp.value))
const labelStyle = computed(() => clampStyle(labelClamp.value))
const descriptionClasses = computed(() => clampClass(descriptionClamp.value))
const descriptionStyle = computed(() => clampStyle(descriptionClamp.value))

useFocusAcrossSwap(() => element.value, '.astryx-item__content', () => props.isDisabled)

const contentRole = useInteractiveRole({
  href: () => (hasParentRole.value || isDelegate.value ? undefined : safeHref.value),
  hasOnClick: () => !hasParentRole.value && !isDelegate.value && props.onClick != null,
})

const contentTag = computed(() => {
  if (contentRole.role.value === 'link')
    return isLinkContent.value && !props.isDisabled ? toRaw(customLink.value as Component) : 'a'

  return contentRole.role.value === 'button' ? 'button' : 'span'
})

function handleContentClick(event: MouseEvent): void {
  props.onClick?.(event)
}

const baseContentAttrs = computed<Record<string, unknown>>(() => {
  const href = safeHref.value
  if (href != null && !hasParentRole.value && !isDelegate.value) {
    // 禁用的链接行没有去处：屏幕阅读器的点击、回车、链接菜单都无处可去，
    // 保留链接角色，也不走路由链接组件。
    if (props.isDisabled) {
      return {
        'role': 'link',
        'aria-disabled': true,
        'tabindex': 0,
        ...pressActionProps,
      }
    }
    return {
      href,
      to: isLinkContent.value ? href : undefined,
      rel: resolvedRel.value,
      target: resolvedTarget.value,
      ...pressActionProps,
    }
  }

  if (contentTag.value === 'button') {
    // 禁用的按钮仍可聚焦（读屏和键盘够得着），但不触发任何动作。
    if (props.isDisabled) {
      return {
        'type': 'button',
        'aria-disabled': true,
        ...disabledInteractionProps(),
        ...pressActionProps,
      }
    }
    return {
      type: 'button',
      onClick: handleContentClick,
      ...pressActionProps,
    }
  }

  return {}
})

const contentAttrs = computed<Record<string, unknown>>(() => {
  const current = currentOnFocusTarget.value && !isDelegate.value ? { 'aria-current': controlCurrent.value } : {}
  return { ...baseContentAttrs.value, ...current }
})

function hasTextSelection(node: HTMLElement): boolean {
  const selection = node.ownerDocument.getSelection?.()

  return (
    selection != null
    && !selection.isCollapsed
    && selection.anchorNode != null
    && node.contains(selection.anchorNode)
  )
}

function hasInteractiveAncestor(target: Element, container: HTMLElement): boolean {
  let current: Element | null = target

  while (current != null && current !== container && current !== container.ownerDocument.body) {
    if (isInteractiveElement(current) || isLayerSurface(current))
      return true

    current = current.parentElement
  }

  return false
}

/** 点按落在行的内边距或粗指针的热区上时，转给行里的链接（带着修饰键，Cmd/Ctrl 点击照样新开标签页）。 */
function followRowLink(event: MouseEvent): void {
  const row = event.currentTarget as HTMLElement
  const anchor = row.querySelector<HTMLElement>('a.astryx-item__content, .astryx-item__content[role="link"]')
  if (anchor == null || event.target !== row || event.detail === 0)
    return
  // 主指针是手指时整行都跟着走；鼠标只有点在盒子外的热区才算（盒子里的内边距不算）。
  const box = row.getBoundingClientRect()
  const isInBand = event.clientX < box.left || event.clientX > box.right || event.clientY < box.top || event.clientY > box.bottom
  if (!isInBand && !isCoarsePointer(row.ownerDocument.defaultView))
    return
  anchor.dispatchEvent(new MouseEvent('click', {
    altKey: event.altKey,
    bubbles: true,
    button: event.button,
    cancelable: true,
    ctrlKey: event.ctrlKey,
    metaKey: event.metaKey,
    shiftKey: event.shiftKey,
  }))
}

function handleContainerClick(event: MouseEvent): void {
  if (props.isDisabled)
    return

  const target = event.target

  if (isListRow && props.onClick == null && safeHref.value != null) {
    followRowLink(event)
    return
  }

  // 往上一直查到行外：在链接或按钮里的行不响应，只读的原生输入框也算控件。
  if (target instanceof HTMLElement && target.closest(NATIVE_CONTROL_SELECTOR) != null)
    return

  // 不在行里的目标（行外挂出去的内容）和带角色的控件（tab、switch、menuitem、checkbox、option……）的点击归它们自己。
  const row = event.currentTarget as HTMLElement
  if (target instanceof Element && (!row.contains(target) || (target !== row && hasInteractiveAncestor(target, row))))
    return

  if (target instanceof Element && isInControlLabel(target, event.currentTarget as Element))
    return

  // 打开着的 Tooltip、HoverCard 里的按下属于气泡自己。
  if (target instanceof Element && isInLayerSurface(target, event.currentTarget as Element))
    return

  props.onClick?.(event)
}

function handleDelegatedClick(event: MouseEvent): void {
  if (props.isDisabled)
    return

  const container = element.value
  const target = event.target

  if (container == null || !(target instanceof HTMLElement))
    return

  if (hasTextSelection(container))
    return

  if (target !== event.currentTarget && hasInteractiveAncestor(target, container))
    return

  const control = toValue(props.interactiveRef)

  if (control == null)
    return

  control.dispatchEvent(new MouseEvent('click', {
    altKey: event.altKey,
    bubbles: event.bubbles,
    button: event.button,
    cancelable: event.cancelable,
    ctrlKey: event.ctrlKey,
    metaKey: event.metaKey,
    shiftKey: event.shiftKey,
  }))
  event.stopPropagation()
}

useDelegatedControl({
  control: () => (isDelegate.value ? toValue(props.interactiveRef) : null),
  current: () => (currentOnFocusTarget.value ? controlCurrent.value as string | boolean | undefined : undefined),
  pressAttributes: pressActionProps,
  delegatesPress: () => !props.isDisabled,
})

// 横滑服务这一行时，面板渲染成根的脱离文档流的子元素，根带上横滑的样式，按键转给面板这一层。
const swipeHost = useItemSwipeHost(props, () => ({
  role: role.value,
  isDisabled: props.isDisabled,
  isDelegate: isDelegate.value,
}))
const swipeLayer = useTemplateRef<{ onKeyDown: (event: KeyboardEvent) => void }>('swipeLayer')

function handleKeydown(event: KeyboardEvent): void {
  swipeLayer.value?.onKeyDown(event)
}

/** 有序列表的行把标记之外的内容收进同一格，列表据此让所有行共用一列标记。 */
const MarkerCell: FunctionalComponent = (_, { slots: inner }) =>
  listRow?.isNumbered.value === true && slots.marker != null
    ? h('span', { class: 'astryx-item__marker-content' }, inner.default?.())
    : inner.default?.()

const rootClick = computed(() => {
  if (isDelegate.value)
    return handleDelegatedClick

  if (hasParentRole.value)
    return props.onClick

  return isInteractive.value ? handleContainerClick : undefined
})

const rootClass = computed(() => ['astryx-item', swipeHost.value != null && 'astryx-item--swipe', isDelegate.value && 'astryx-item--delegate', attrs.class])

const forwardedAttrs = computed(() => Object.fromEntries(
  Object.entries(attrs).filter(([key]) => !CONTROLLED_ATTRS.has(key)),
))

function focus(options?: FocusOptions): void {
  const control = element.value?.querySelector<HTMLElement>('a[href], button:not([disabled])')
  control?.focus(options)
}

function blur(): void {
  const active = element.value?.ownerDocument.activeElement

  if (active instanceof HTMLElement && element.value?.contains(active))
    active.blur()
}

defineExpose({ element, focus, blur })
</script>

<template>
  <component
    :is="as"
    ref="root"
    v-bind="forwardedAttrs"
    :aria-current="currentOnFocusTarget ? undefined : ariaCurrent"
    :aria-disabled="isDisabled || undefined"
    :aria-selected="allowsAriaSelected && isSelected ? true : undefined"
    :class="rootClass"
    :data-align="align"
    :data-density="density"
    :data-disabled="isDisabled || undefined"
    :data-highlighted="isHighlighted || undefined"
    :data-inert="isDisabled && !hasParentRole ? true : undefined"
    :data-interactive="isInteractive || undefined"
    :data-selected="isSelected || undefined"
    :data-astryx-pressable="pressable ? '' : undefined"
    :data-astryx-press-container="pressContainerMark"
    :role="role"
    :style="attrs.style as StyleValue"
    @keydown="handleKeydown"
    @click="rootClick"
  >
    <SwipeActionsLayer
      v-if="swipeHost"
      ref="swipeLayer"
      :leading="swipeHost.leading"
      :trailing="swipeHost.trailing"
      :behavior="swipeHost.behavior"
      :item-key="swipeHost.itemKey"
    />
    <slot name="marker" />
    <MarkerCell>
      <component :is="leading" v-if="leading" />
      <span v-if="$slots.startContent" class="astryx-item__start">
        <slot name="startContent" />
      </span>
      <component
        :is="contentTag"
        v-bind="contentAttrs"
        class="astryx-item__content"
        :class="{ 'astryx-item__content--inline': isInline }"
      >
        <span
          v-if="hasLabel"
          :id="shownLabelId ?? undefined"
          class="astryx-item__label"
          :class="labelClasses"
          :style="labelStyle"
        >
          <slot name="label">{{ label }}</slot>
        </span>
        <span
          v-if="hasDescription"
          :id="descriptionIdBase"
          class="astryx-item__description"
          :class="descriptionClasses"
          :style="descriptionStyle"
        >
          <slot name="description">{{ description }}</slot>
        </span>
      </component>
      <span v-if="$slots.endContent" class="astryx-item__end">
        <slot name="endContent" />
      </span>
      <component :is="trailing" v-if="trailing" />
    </MarkerCell>
  </component>
</template>
