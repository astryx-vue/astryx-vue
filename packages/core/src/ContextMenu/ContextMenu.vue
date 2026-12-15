<script setup lang="ts">
import type { StyleValue } from 'vue'
import type { MenuDirection } from '../DropdownMenu/menuDirection.js'
import type { ContextMenuEmits, ContextMenuItemData, ContextMenuProps, ContextMenuSlots } from './types.js'
import { computed, nextTick, onBeforeUnmount, onMounted, provide, ref, useAttrs, useId, useTemplateRef, watch } from 'vue'
import { useDismiss } from '../composables/useDismiss.js'
import { useLongPress } from '../composables/useLongPress.js'
import { useOverflow } from '../composables/useOverflow.js'
import { MenuBottomSheet } from '../DropdownMenu/lazyMenuBottomSheet.js'
import { readMenuDirection } from '../DropdownMenu/menuDirection.js'
import { useMenuDrillIn } from '../DropdownMenu/useMenuDrillIn.js'
import LayerContentBoundary from '../layer/LayerContentBoundary.vue'
import { useHeldPresentation } from '../layer/useHeldPresentation.js'
import { usePositionedLayer } from '../layer/usePositionedLayer.js'
import { useComponentMessages } from '../locale/context.js'
import { contextMenuMessages } from '../locale/messages/context-menu.js'
import { useScrollbars } from '../Scrollbars/useScrollbars.js'
import { isAndroidPlatform } from '../utils/isApplePlatform.js'
import { createBrowserMenuHandOff } from './browserMenuHandOff.js'
import { contextMenuContextKey } from './context.js'
import ContextMenuItems from './ContextMenuItems.vue'
import { useMenuNav } from './menuNav.js'
import { resetMenuPress, useMenuPress } from './useMenuPress.js'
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

/** Where the menu's own corner sits relative to the cursor point. */
const GAP = 0
const DEFAULT_MIN_WIDTH = 160
const openModel = defineModel<boolean | undefined>('isOpen', { default: undefined })
const localIsOpen = ref(false)
const isOpen = computed(() => openModel.value ?? localIsOpen.value)
const { isSheet, settle: settlePresentation } = useHeldPresentation(() => props.presentation, isOpen)

const menuId = `astryx-context-menu-${useId()}`
const trigger = useTemplateRef<HTMLElement>('trigger')
const cursorAnchor = useTemplateRef<HTMLElement>('cursorAnchor')
const panel = useTemplateRef<HTMLElement>('panel')
// 菜单挂在 body 上：打开时把触发区域的方向写到菜单的 `dir` 上，子菜单的箭头和按键跟着它。
const menuDir = ref<MenuDirection>()
useScrollbars(panel)
const cursorPoint = ref({ x: 0, y: 0 })

let previouslyFocused: HTMLElement | null = null

const { position, teleportTarget, update: updatePosition } = usePositionedLayer({
  anchor: cursorAnchor,
  layer: panel,
  isOpen,
  placement: computed(() => 'below' as const),
  alignment: computed(() => 'start' as const),
  gap: GAP,
})

const nav = useMenuNav({
  menuRef: panel,
  onClose: () => closeMenu({ restoreFocus: true }),
})

const hasOverflow = useOverflow(panel, isOpen)

const menuPress = useMenuPress({
  menuRef: panel,
  isEnabled: () => isOpen.value,
  onDismiss: () => closeMenu(),
})

const browserMenuHandOff = createBrowserMenuHandOff()

// 手指或笔按住时自己计时打开菜单：iOS Safari 长按不发 `contextmenu`。安卓浏览器会在它自己的长按时机
// （Chrome 跟随系统的「触摸和按住」设置）发 `contextmenu`，菜单那时由 onTriggerContextMenu 打开，这里不计时。
const longPress = useLongPress({
  isDisabled: () => props.isDisabled || isAndroidPlatform(),
  onLongPress: (point) => {
    if (browserMenuHandOff.handsToBrowser())
      return
    const rect = trigger.value?.getBoundingClientRect()
    openAt(
      rect == null ? point.x : point.x - rect.left,
      rect == null ? point.y : point.y - rect.top,
    )
  },
})

const { drillIn, host, isDrilled } = useMenuDrillIn(isOpen)

useDismiss({
  container: panel,
  isEnabled: isOpen,
  onDismiss: () => closeMenu(),
  onEscape: () => {
    if (drillIn.value.viewStack.length > 0) {
      drillIn.value.pop()
      return
    }
    closeMenu({ restoreFocus: true })
  },
})

function formatSize(value: number | string): string {
  return typeof value === 'number' ? `${value}px` : value
}

const panelStyle = computed(() => {
  const style: Record<string, string> = {
    'left': `${position.value.left}px`,
    'top': `${position.value.top}px`,
    '--_context-menu-min-width': formatSize(props.menuWidth ?? DEFAULT_MIN_WIDTH),
  }
  if (props.menuWidth != null)
    style['--_context-menu-width'] = formatSize(props.menuWidth)
  return style
})

function restoreFocus(): void {
  const target = previouslyFocused
  previouslyFocused = null
  if (target != null && target.isConnected)
    target.focus()
}

function focusPanelOrFirstRow(): void {
  if (isSheet.value)
    return
  if (!nav.focusFirst())
    panel.value?.focus({ preventScroll: true })
}

function setOpen(next: boolean): void {
  if (isOpen.value === next)
    return
  openModel.value = next
  localIsOpen.value = next
  emit('openChange', next)
}

function onSheetOpen(open: unknown): void {
  if (open === false)
    closeMenu()
}

function closeMenu(options: { restoreFocus?: boolean } = {}): void {
  if (!isOpen.value)
    return
  const active = panel.value?.ownerDocument.activeElement
  const hadFocus = active != null && panel.value?.contains(active) === true
  setOpen(false)
  if (options.restoreFocus === true || hadFocus)
    restoreFocus()
}

/**
 * Place the zero-size cursor anchor at a point in the trigger's local space and
 * open the menu there. Anchoring inside the trigger, rather than storing
 * viewport coordinates on the panel, is what makes the menu follow its content
 * on scroll and flip against the viewport edges.
 */
function openAt(localX: number, localY: number): void {
  cursorPoint.value = { x: localX, y: localY }
  menuDir.value = readMenuDirection(trigger.value)
  previouslyFocused = trigger.value?.ownerDocument.activeElement instanceof HTMLElement
    ? trigger.value.ownerDocument.activeElement
    : null
  setOpen(true)
}

function onTriggerContextMenu(event: MouseEvent): void {
  if (props.isDisabled || browserMenuHandOff.handsToBrowser())
    return
  event.preventDefault()
  const rect = trigger.value?.getBoundingClientRect()
  const isKeyboardInvoked = event.clientX === 0 && event.clientY === 0 && event.detail === 0
  openAt(
    isKeyboardInvoked || rect == null ? 0 : event.clientX - rect.left,
    isKeyboardInvoked || rect == null ? (rect?.height ?? 0) : event.clientY - rect.top,
  )
}

function onTriggerPointerDown(event: PointerEvent): void {
  if (event.pointerType === 'mouse')
    return
  // A mouse opens the menu with a right-click; a finger has no right button,
  // so a held press is what opens it.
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

function applyOpenState(next: boolean): void {
  if (next) {
    updatePosition()
    void nextTick(focusPanelOrFirstRow)
    return
  }
  nav.resetTypeahead()
}

// 面板在第一次打开时才挂上，之后一直留着（退场动画照常播）：从没打开过的菜单不往页面加节点，
// 每个单元格都带菜单的大表格因此不用为它们付出代价。
const hasOpened = ref(isOpen.value)
watch(isOpen, (open) => {
  if (open)
    hasOpened.value = true
})
watch(isOpen, applyOpenState)

onMounted(() => {
  if (isOpen.value)
    applyOpenState(true)
})

watch(() => props.isDisabled, (isDisabled) => {
  if (isDisabled)
    closeMenu()
})

onBeforeUnmount(() => {
  resetMenuPress()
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
    @pointercancel="longPress.cancel"
    @pointerdown="onTriggerPointerDown"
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

  <Teleport v-if="hasOpened" :to="teleportTarget">
    <Transition name="astryx-context-menu">
      <div
        v-show="isOpen && !isSheet"
        :id="menuId"
        ref="panel"
        :aria-label="isDrilled ? undefined : menuName"
        class="astryx-context-menu"
        :class="attrs.class"
        :data-overflow="hasOverflow || undefined"
        :data-placement="position.placement"
        :data-size="size"
        :data-width="menuWidth != null ? 'custom' : undefined"
        data-astryx-menu-press
        :dir="menuDir"
        :role="isDrilled ? 'none' : 'menu'"
        :style="[panelStyle, attrs.style as StyleValue]"
        tabindex="-1"
        @contextmenu.prevent
        @keydown="nav.handleKeyDown"
        @pointerdown="menuPress.onPointerDown"
      >
        <LayerContentBoundary>
          <div class="astryx-dropdown-menu-tree" :hidden="isDrilled || undefined" :inert="isDrilled || undefined">
            <ContextMenuItems
              v-if="items != null"
              :items="items"
              @select="onSelect"
            />
            <slot v-else name="content" />
          </div>
          <div v-if="!isSheet" :ref="assignHost" class="astryx-dropdown-menu-tree" />
        </LayerContentBoundary>
      </div>
    </Transition>
  </Teleport>
  <MenuBottomSheet
    v-if="isSheet"
    :is-open="isOpen"
    :label="menuName"
    @update:is-open="onSheetOpen"
    @load-failure="browserMenuHandOff.arm"
    @motion-complete="$event === 'exiting' && settlePresentation()"
  >
    <div class="astryx-context-menu-sheet" :role="isDrilled ? 'none' : 'menu'" :aria-label="isDrilled ? undefined : menuName" :dir="menuDir">
      <div class="astryx-dropdown-menu-tree" :hidden="isDrilled || undefined" :inert="isDrilled || undefined">
        <ContextMenuItems
          v-if="items != null"
          :items="items"
          @select="onSelect"
        />
        <slot v-else name="content" />
      </div>
      <div :ref="assignHost" class="astryx-dropdown-menu-tree" />
    </div>
  </MenuBottomSheet>
</template>
