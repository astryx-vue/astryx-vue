<script setup lang="ts">
import type { StyleValue } from 'vue'
import type { MenuDirection } from '../DropdownMenu/menuDirection.js'
import type { ContextMenuEmits, ContextMenuItemData, ContextMenuProps, ContextMenuSlots } from './types.js'
import { computed, provide, ref, useAttrs, useId, useTemplateRef, watch } from 'vue'
import { useLongPress } from '../composables/useLongPress.js'
import { readMenuDirection } from '../DropdownMenu/menuDirection.js'
import { useMenuDrillIn } from '../DropdownMenu/useMenuDrillIn.js'
import { useHeldPresentation } from '../layer/useHeldPresentation.js'
import { useComponentMessages } from '../locale/context.js'
import { contextMenuMessages } from '../locale/messages/context-menu.js'
import { isContextRequestKey, MENU_ECHO_MS } from '../utils/inputStream.js'
import { isAndroidPlatform } from '../utils/isApplePlatform.js'
import { isRtlElement } from '../utils/isRtlElement.js'
import { createBrowserMenuHandOff } from './browserMenuHandOff.js'
import { contextMenuContextKey } from './context.js'
import {
  contextMenuSurfaceLoadFailed,
  dropHeldContextMenuOpen,
  holdContextMenuOpen,
  loadContextMenuSurface,
  loadedContextMenuSurface,
  takeHeldContextMenuOpen,
} from './lazyContextMenuSurface.js'
import '../../styles/context-menu.css'

defineOptions({ name: 'AstryxContextMenu', inheritAttrs: false })
const props = withDefaults(defineProps<ContextMenuProps>(), {
  isDisabled: false,
  presentation: 'popover',
  size: 'md',
  triggerAs: 'div',
})

const emit = defineEmits<ContextMenuEmits>()

defineSlots<ContextMenuSlots>()

const attrs = useAttrs()
const messages = useComponentMessages({ contextMenu: contextMenuMessages })
const menuName = computed(() => props.label ?? messages.value.contextMenu.label)

/**
 * `class` and `style` describe the painted menu surface, the way upstream's
 * `className`/`style` do; everything else describes the trigger area.
 */
const triggerAttrs = computed(() => Object.fromEntries(
  Object.entries(attrs).filter(([key]) => key !== 'class' && key !== 'style'),
))

const openModel = defineModel<boolean | undefined>('isOpen', { default: undefined })
const localIsOpen = ref(false)
const isOpen = computed(() => openModel.value ?? localIsOpen.value)
const { isSheet, settle: settlePresentation } = useHeldPresentation(() => props.presentation, isOpen)

const menuId = `astryx-context-menu-${useId()}`
const trigger = useTemplateRef<HTMLElement>('trigger')
const cursorAnchor = useTemplateRef<HTMLElement>('cursorAnchor')
const surfaceRef = useTemplateRef<{ containsFocus: () => boolean }>('surfaceRef')
// 菜单挂在 body 上：打开时把触发区域的方向写到菜单的 `dir` 上，子菜单的箭头和按键跟着它。
const menuDir = ref<MenuDirection>()
const cursorPoint = ref({ x: 0, y: 0 })

let previouslyFocused: HTMLElement | null = null
let lastRequestKeyAt = Number.NEGATIVE_INFINITY

const browserMenuHandOff = createBrowserMenuHandOff()

function checkMenuUnavailable(): boolean {
  return contextMenuSurfaceLoadFailed.value || browserMenuHandOff.handsToBrowser()
}

function preloadSurface(): void {
  if (!props.isDisabled && loadedContextMenuSurface.value == null)
    void loadContextMenuSurface()
}

function retryMenu(): void {
  if (loadedContextMenuSurface.value == null)
    void loadContextMenuSurface()
}

// 手指或笔按住时自己计时打开菜单：iOS Safari 长按不发 `contextmenu`。安卓浏览器会在它自己的长按时机
// （Chrome 跟随系统的「触摸和按住」设置）发 `contextmenu`，菜单那时由 onTriggerContextMenu 打开，这里不计时。
const longPress = useLongPress({
  isDisabled: () => props.isDisabled || isAndroidPlatform(),
  onLongPress: (point) => {
    if (checkMenuUnavailable()) {
      retryMenu()
      return
    }
    const rect = trigger.value?.getBoundingClientRect()
    openAt(
      rect == null ? point.x : point.x - rect.left,
      rect == null ? point.y : point.y - rect.top,
    )
  },
})

const { drillIn, host, isDrilled } = useMenuDrillIn(isOpen)

function restoreFocus(): void {
  const target = previouslyFocused
  previouslyFocused = null
  if (target != null && target.isConnected)
    target.focus()
}

function setOpen(next: boolean): void {
  if (isOpen.value === next)
    return
  openModel.value = next
  localIsOpen.value = next
  emit('openChange', next)
}

function closeMenu(options: { restoreFocus?: boolean } = {}): void {
  if (!isOpen.value)
    return
  const hadFocus = surfaceRef.value?.containsFocus() === true
  setOpen(false)
  if (options.restoreFocus === true || hadFocus)
    restoreFocus()
}

function onPopDrillIn(): boolean {
  if (drillIn.value.viewStack.length > 0) {
    drillIn.value.pop()
    return true
  }
  return false
}

/**
 * Place the zero-size cursor anchor at a point in the trigger's local space and
 * open the menu there. If the menu surface module has not arrived yet, hold
 * the request so only the latest trigger opens once it loads.
 */
function openAt(localX: number, localY: number): void {
  cursorPoint.value = { x: localX, y: localY }
  menuDir.value = readMenuDirection(trigger.value)
  previouslyFocused = trigger.value?.ownerDocument.activeElement instanceof HTMLElement
    ? trigger.value.ownerDocument.activeElement
    : null
  if (loadedContextMenuSurface.value != null) {
    dropHeldContextMenuOpen()
    setOpen(true)
    return
  }
  const request = {}
  holdContextMenuOpen(request)
  void loadContextMenuSurface().then((isLoaded) => {
    if (!takeHeldContextMenuOpen(request) || !isLoaded)
      return
    if (trigger.value?.isConnected && !props.isDisabled)
      setOpen(true)
  })
}

function onTriggerKeyDown(event: KeyboardEvent): void {
  if (isContextRequestKey(event))
    lastRequestKeyAt = event.timeStamp
}

function onTriggerContextMenu(event: MouseEvent): void {
  if (props.isDisabled)
    return
  if (checkMenuUnavailable()) {
    longPress.cancel()
    retryMenu()
    return
  }
  event.preventDefault()
  const rect = trigger.value?.getBoundingClientRect()
  // Chromium 下 Shift+F10 / ContextMenu 键派发的 contextmenu 坐标在聚焦元素中心而非 (0, 0)，
  // 因此结合最近一次请求键时间戳判断是否为键盘唤起，键盘打开锚定 trigger 底部起始角（含 RTL）。
  const isKeyboardInvoked = event.timeStamp - lastRequestKeyAt < MENU_ECHO_MS
    || (event.clientX === 0 && event.clientY === 0 && event.detail === 0)
  let localX = 0
  let localY = rect?.height ?? 0
  if (rect && isKeyboardInvoked) {
    const isRtl = isRtlElement(trigger.value ?? null)
    localX = (isRtl ? rect.right : rect.left) - rect.left
    localY = rect.bottom - rect.top
  }
  else if (rect && !isKeyboardInvoked) {
    localX = event.clientX - rect.left
    localY = event.clientY - rect.top
  }
  openAt(localX, localY)
}

function onTriggerPointerEnter(event: PointerEvent): void {
  if (event.pointerType !== 'touch')
    preloadSurface()
}

function onTriggerPointerDown(event: PointerEvent): void {
  preloadSurface()
  if (event.pointerType === 'mouse')
    return
  longPress.start({ x: event.clientX, y: event.clientY })
}

function onTriggerPointerMove(event: PointerEvent): void {
  if (event.pointerType === 'mouse')
    return
  longPress.moveTo({ x: event.clientX, y: event.clientY })
}

function onSelect(item: ContextMenuItemData, event: MouseEvent): void {
  emit('select', item, event)
}

function assignHost(element: unknown): void {
  host.value = element instanceof HTMLElement ? element : null
}

provide(contextMenuContextKey, {
  closeMenu,
  drillIn,
  isOpen,
  menuLabel: menuName,
  menuSize: computed(() => props.size),
})

// 面板在第一次打开且模块到达后才挂上，之后一直留着（退场动画照常播）。
const hasOpened = ref(isOpen.value)
watch(isOpen, (open) => {
  if (open) {
    hasOpened.value = true
    if (loadedContextMenuSurface.value == null)
      void loadContextMenuSurface()
  }
}, { immediate: true })

watch(() => props.isDisabled, (isDisabled) => {
  if (isDisabled)
    closeMenu()
})

const element = computed(() => trigger.value ?? null)

defineExpose({
  blur: () => trigger.value?.blur(),
  close: () => closeMenu({ restoreFocus: true }),
  element,
  focus: () => trigger.value?.focus(),
  open: () => openAt(0, 0),
})
</script>

<template>
  <component
    :is="triggerAs === 'span' ? 'span' : 'div'"
    ref="trigger"
    v-bind="triggerAttrs"
    class="astryx-context-menu-trigger"
    :data-disabled="isDisabled || undefined"
    :data-open="isOpen ? 'open' : undefined"
    @contextmenu="onTriggerContextMenu"
    @focusin="preloadSurface"
    @keydown="onTriggerKeyDown"
    @pointercancel="longPress.cancel"
    @pointerdown="onTriggerPointerDown"
    @pointerenter="onTriggerPointerEnter"
    @pointermove="onTriggerPointerMove"
    @pointerup="longPress.cancel"
  >
    <slot />
    <span
      ref="cursorAnchor"
      aria-hidden="true"
      class="astryx-context-menu-anchor"
      :style="{ left: `${cursorPoint.x}px`, top: `${cursorPoint.y}px` }"
    />
  </component>

  <component
    :is="loadedContextMenuSurface"
    v-if="hasOpened && loadedContextMenuSurface != null"
    ref="surfaceRef"
    :menu-id="menuId"
    :menu-name="menuName"
    :is-open="isOpen"
    :is-sheet="isSheet"
    :is-drilled="isDrilled"
    :size="size"
    :menu-width="menuWidth"
    :menu-dir="menuDir"
    :cursor-anchor="cursorAnchor"
    :items="items"
    :surface-class="attrs.class"
    :surface-style="attrs.style as StyleValue"
    :assign-host="assignHost"
    :on-close="closeMenu"
    :on-pop-drill-in="onPopDrillIn"
    :on-select="onSelect"
    :on-sheet-load-failure="browserMenuHandOff.arm"
    :on-sheet-settled="settlePresentation"
  >
    <template v-if="$slots.content" #content>
      <slot name="content" />
    </template>
  </component>
</template>
