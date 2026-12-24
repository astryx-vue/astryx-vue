<script setup lang="ts">
import type { CSSProperties } from 'vue'
import type { MenuPressPointerType } from '../composables/internal/menuPressGesture.js'
import type { DropdownMenuContextValue } from './context.js'
import type { DropdownMenuFrameState } from './frame.js'
import type { MenuDirection } from './menuDirection.js'
import type { DropdownMenuEmits, DropdownMenuProps, DropdownMenuSlots, DropdownMenuTriggerProps } from './types.js'
import { computed, markRaw, nextTick, onBeforeUnmount, onMounted, provide, reactive, ref, shallowRef, useAttrs, useId, useSlots, watch } from 'vue'
import Button from '../Button/Button.vue'
import { useFocusReturnVisibility } from '../composables/internal/useFocusReturnVisibility.js'
import { useDismiss } from '../composables/useDismiss.js'
import { useMenuPress } from '../composables/useMenuPress.js'
import { useOverflow } from '../composables/useOverflow.js'
import Icon from '../Icon/Icon.vue'
import { useHeldPresentation } from '../layer/useHeldPresentation.js'
import { useMenuEntranceHold } from '../layer/useMenuEntranceHold.js'
import { usePositionedLayer } from '../layer/usePositionedLayer.js'
import { useScrollbars } from '../Scrollbars/useScrollbars.js'
import DropdownMenuFrame from './DropdownMenuFrame.vue'
import { dropdownMenuFrameKey } from './frame.js'
import { useSheetIntent } from './lazyMenuBottomSheet.js'
import { readMenuDirection } from './menuDirection.js'
import { menuSurfaceStyle } from './menuSurfaceStyle.js'
import { createPressAdoption } from './pressAdoption.js'
import { useDropdownMenuMessages } from './useDropdownMenuMessages.js'
import { useMenuDrillIn } from './useMenuDrillIn.js'
import { useMenuFocus } from './useMenuFocus.js'
import { useMenuNaming } from './useMenuNaming.js'
import { useMenuRegions } from './useMenuRegions.js'
import { useMenuSurfaceKeys } from './useMenuSurfaceKeys.js'
import { useMenuTouchGrow } from './useMenuTouchGrow.js'
import '../../styles/dropdown-menu.css'

defineOptions({ name: 'AstryxDropdownMenu', inheritAttrs: false })
const props = withDefaults(defineProps<DropdownMenuProps>(), {
  alignment: 'start',
  hasChevron: true,
  placement: 'below',
})

const emit = defineEmits<DropdownMenuEmits>()
defineSlots<DropdownMenuSlots>()

const attrs = useAttrs()
const slots = useSlots()
const messages = useDropdownMenuMessages()
const focusReturn = useFocusReturnVisibility()

const GAP = 4

const open = defineModel<boolean | undefined>('isMenuOpen', { default: undefined })

const localIsOpen = shallowRef(false)
const isOpen = computed(() => open.value ?? localIsOpen.value)

const uid = useId()
const menuId = `astryx-dropdown-menu-${uid}`
const triggerId = `astryx-dropdown-menu-trigger-${uid}`

const anchorRef = ref<HTMLElement | null>(null)
// 菜单挂在 body 上：打开时把触发处的方向写到菜单的 `dir` 上，子菜单的箭头和按键跟着它。
const menuDir = ref<MenuDirection>()
const surfaceRef = ref<HTMLElement | null>(null)
useScrollbars(surfaceRef)
const popoverRef = ref<HTMLElement | null>(null)
const headerRef = ref<HTMLElement | null>(null)
const footerRef = ref<HTMLElement | null>(null)
const anchorWidth = ref(0)
const regionFocus = ref(false)
let suppressRegionRing = false
const shouldFocusOnOpen = shallowRef(false)
const focusLastOnOpen = shallowRef(false)
let openModality: 'keyboard' | 'pointer' = 'keyboard'
let armedTriggerClickGuard = false

const hasRegions = computed(() => slots.header != null || slots.footer != null)
const { drillIn, host, isDrilled } = useMenuDrillIn(isOpen)
const positionedEl = computed(() => (hasRegions.value ? popoverRef.value : surfaceRef.value))
const { isSheet, settle: onSheetSettled } = useHeldPresentation(() => props.presentation ?? 'popover', isOpen)
const sheetIntent = useSheetIntent({
  isEnabled: () => props.presentation !== 'popover',
  isOpen: () => isOpen.value && isSheet.value,
})
const hasSheetIntent = sheetIntent.hasIntent
const startSheetLoad = sheetIntent.start
const onTriggerPointerEnter = sheetIntent.onPointerEnter

const sheetOpen = computed({
  get: () => isSheet.value && isOpen.value,
  set: (open: boolean) => {
    if (!open)
      closeMenu()
  },
})

const buttonProps = computed(() => ({
  label: messages.value.dropdownMenu.label,
  ...props.button,
}))
const menuSize = computed(() => buttonProps.value.size ?? 'md')
const isIconOnly = computed(() => buttonProps.value.isIconOnly === true)
const hasChevron = computed(() => props.hasChevron && !isIconOnly.value)

const { captureTriggerName, menuAriaLabel, menuAriaLabelledBy, menuLabel, sheetLabel, surfaceId } = useMenuNaming({
  attrs: () => attrs,
  buttonLabel: () => buttonProps.value.label,
  fallback: () => messages.value.dropdownMenu.label,
  getTriggerControl: () => getTriggerControl(),
  hasCustomTrigger: () => slots.trigger != null,
  menuId,
  triggerId,
})

const dialogLabel = computed(() => menuLabel.value ?? messages.value.dropdownMenu.label)
const dialogId = `${menuId}-dialog`
const popupKind = computed(() => (hasRegions.value ? 'dialog' : 'menu'))
const controlsId = computed(() => (hasRegions.value ? dialogId : surfaceId.value))
const focusRing = computed(() => (focusReturn.isFocusRingSuppressed.value ? 'off' : undefined))
const hasOverflow = useOverflow(surfaceRef, isOpen)

const forwardedAttrs = computed(() => Object.fromEntries(
  Object.entries(attrs).filter(([key]) => !['class', 'style', 'id', 'aria-label', 'aria-labelledby'].includes(key)),
))

// 浮层自己跟踪开合：挂载时就已经展开的受控菜单也要有一次进场。
const layerIsOpen = ref(false)

const { position, teleportTarget, detach: detachPosition } = usePositionedLayer({
  anchor: anchorRef,
  layer: positionedEl,
  isOpen: layerIsOpen,
  placement: computed(() => props.placement),
  alignment: computed(() => props.alignment),
  gap: GAP,
})

watch(isOpen, (nowOpen) => {
  layerIsOpen.value = nowOpen && !isSheet.value
})
// 触屏呈现下，菜单进场之后手指或笔在外面的一下关掉菜单，下面响应 click 的控件收不到它；
// 传送到别处的子菜单算菜单里面。
useMenuEntranceHold(positionedEl, layerIsOpen, {
  isEnabled: () => props.presentation !== 'popover',
  owner: () => anchorRef.value,
  contains: target => target instanceof Element && target.classList.contains('astryx-dropdown-submenu'),
  onOutside: () => closeMenu(),
})
// 手指或笔打开的锚定菜单从触发器长出，关闭时缩回去（Popover 的表面动效）。
const touchGrow = useMenuTouchGrow({ layer: positionedEl, source: () => anchorRef.value, isShown: layerIsOpen, isUikit: () => props.presentation !== 'popover' })

const surfaceStyle = computed<CSSProperties>(() => (isSheet.value
  ? {}
  : menuSurfaceStyle({ ...position.value, anchorWidth: anchorWidth.value, menuWidth: props.menuWidth, menuMaxHeight: props.menuMaxHeight })))

const focusNav = useMenuFocus({ list: surfaceRef })

useDismiss({
  container: positionedEl,
  trigger: anchorRef,
  isEnabled: computed(() => isOpen.value && !isSheet.value),
  onDismiss: closeMenu,
  onEscape: () => {
    if (drillIn.value.viewStack.length > 0) {
      drillIn.value.pop()
      return
    }
    closeMenu()
  },
})

function emitOpenChange(next: boolean): void {
  localIsOpen.value = next
  open.value = next
  emit('openChange', next)
}

function focusSurface(): void {
  suppressRegionRing = openModality === 'pointer'
  surfaceRef.value?.focus({ preventScroll: true })
  suppressRegionRing = false
}

function onSurfaceFocus(event: FocusEvent): void {
  if (event.target !== surfaceRef.value) {
    regionFocus.value = false
    return
  }
  regionFocus.value = hasRegions.value && !suppressRegionRing
}

function assignElement(target: { value: HTMLElement | null }, element: unknown): void {
  target.value = element instanceof HTMLElement ? element : null
}

function assignHost(element: unknown): void {
  host.value = element instanceof HTMLElement ? element : null
}

function isTriggerDisabled(): boolean {
  const control = getTriggerControl()
  return control?.matches(':disabled, [aria-disabled="true"]') === true
}

let focusCycle = 0
let isUnmounted = false

function cancelInitialFocus(): void {
  focusCycle += 1
  shouldFocusOnOpen.value = false
  focusLastOnOpen.value = false
  openModality = 'keyboard'
}

function openMenu(modality: 'keyboard' | 'pointer', pointerType?: MenuPressPointerType): boolean {
  if (isTriggerDisabled() || isOpen.value)
    return false
  touchGrow.markOpen(modality, pointerType)
  focusReturn.resetFocusReturn()
  openModality = modality
  shouldFocusOnOpen.value = true
  emitOpenChange(true)
  if (open.value !== undefined) {
    void nextTick(() => {
      // 受控模式下父级拒绝打开时，清掉待执行的初始聚焦意图。
      if (!isUnmounted && !isOpen.value && shouldFocusOnOpen.value)
        cancelInitialFocus()
    })
  }
  return true
}

const adoption = createPressAdoption()
const press = useMenuPress({
  menuRef: surfaceRef,
  triggerRef: anchorRef,
  // 没写 presentation 时，打开菜单的手指按 UIMenu 的方式挑行；写死 'popover' 才按指针的规则。
  touchModel: props.presentation === 'popover' ? 'pointer' : 'uikit',
  isEnabled: () => !isSheet.value && !isTriggerDisabled(),
  onTriggerPress: (pointerType) => {
    if (adoption.isTaking())
      return true
    if (isOpen.value) {
      closeMenu()
      return false
    }
    return openMenu('pointer', pointerType)
  },
  onDismiss: () => closeMenu(),
})

function closeMenu(): void {
  if (!isOpen.value)
    return
  cancelInitialFocus()
  focusReturn.prepareFocusReturn()
  press.cancel()
  emitOpenChange(false)
}

function getTriggerControl(): HTMLElement | null {
  const anchor = anchorRef.value
  if (anchor == null)
    return null
  if (anchor.matches('button, a[href], [role="button"], [tabindex]'))
    return anchor
  return anchor.querySelector<HTMLElement>('button, a[href], [role="button"], [tabindex]')
}

async function focusMenuOnOpen(): Promise<void> {
  if (!isOpen.value || !shouldFocusOnOpen.value)
    return
  const cycle = ++focusCycle
  await nextTick()
  const surface = surfaceRef.value
  // 关闭、卸载、重开或节点已断开时丢弃过期回调，不抢走焦点；异步 BottomSheet 尚未到达时保留请求。
  if (isUnmounted || cycle !== focusCycle || !isOpen.value || !shouldFocusOnOpen.value)
    return
  if (surface == null)
    return
  if (!surface.isConnected)
    return
  shouldFocusOnOpen.value = false
  const isPointerOpen = openModality === 'pointer'
  // 按住的指针在这一帧之前已经点亮了某一行：那一行留着，它就是指针底下的行。
  const active = surface.ownerDocument.activeElement
  const isRowLit = isPointerOpen && active !== surface && surface.contains(active)
  const hasFocusedRow = isRowLit || (!isPointerOpen && (focusLastOnOpen.value ? focusNav.focusLast() : focusNav.focusFirst()))
  focusLastOnOpen.value = false
  if (!isRowLit && (isPointerOpen || !hasFocusedRow))
    focusSurface()
  openModality = 'keyboard'
}

const regions = useMenuRegions({
  closeMenu,
  footer: footerRef,
  hasRegions,
  header: headerRef,
  menu: surfaceRef,
})

const { onKeydown: onSurfaceKeydown, resetTypeahead } = useMenuSurfaceKeys({
  focusNav,
  regions,
  hasRegions: () => hasRegions.value,
  closeMenu,
})

watch(isOpen, async (nowOpen) => {
  layerIsOpen.value = nowOpen && !isSheet.value
  if (nowOpen) {
    adoption.take(press)
    captureTriggerName()
    menuDir.value = readMenuDirection(anchorRef.value)
    anchorWidth.value = anchorRef.value?.getBoundingClientRect().width ?? 0
    await focusMenuOnOpen()
    return
  }

  cancelInitialFocus()
  resetTypeahead()
  const active = typeof document !== 'undefined' ? document.activeElement : null
  const surface = surfaceRef.value
  const focusWasLost = active == null || active === (typeof document !== 'undefined' ? document.body : null)
  if (focusWasLost || (surface != null && surface.contains(active as Node))) {
    await nextTick()
    if (!isUnmounted && !isOpen.value)
      getTriggerControl()?.focus({ preventScroll: true })
  }
})
watch(surfaceRef, () => void focusMenuOnOpen())

function onTriggerClick(event: MouseEvent): void {
  // Enter, Space, and a press that already opened the menu spend their click.
  if (armedTriggerClickGuard || press.isTriggerClickFromPress()) {
    armedTriggerClickGuard = false
    return
  }
  if (isOpen.value) {
    emit('click')
    closeMenu()
    return
  }
  // detail === 0 marks a synthesized click from assistive technology, which is
  // treated as a keyboard open so those users land on the first row too.
  openMenu(event.detail === 0 ? 'keyboard' : 'pointer')
  emit('click')
}

function onTriggerKeydown(event: KeyboardEvent): void {
  if (!isOpen.value) {
    if (event.key !== 'ArrowDown' && event.key !== 'ArrowUp' && event.key !== 'Enter' && event.key !== ' ')
      return
    event.preventDefault()
    if (event.repeat)
      return
    if (event.key === 'Enter' || event.key === ' ') {
      armedTriggerClickGuard = true
      setTimeout(() => {
        armedTriggerClickGuard = false
      }, 0)
    }
    focusLastOnOpen.value = event.key === 'ArrowUp'
    openMenu('keyboard')
    return
  }
  // Open with focus still on the trigger — a menu that mounted open, or a
  // pointer open followed by Shift+Tab — has nothing in the tab order to reach
  // its rows, so ArrowDown walks in the way a keyboard open would land.
  if (event.key === 'ArrowDown') {
    event.preventDefault()
    if (!focusNav.focusFirst())
      focusSurface()
  }
}

const triggerProps = computed<DropdownMenuTriggerProps>(() => ({
  'id': triggerId,
  'aria-haspopup': popupKind.value,
  'aria-expanded': isOpen.value,
  'aria-controls': controlsId.value,
  'data-astryx-focus-ring': focusRing.value,
  'onClick': onTriggerClick,
  'onKeyDown': onTriggerKeydown,
  'onFocus': focusReturn.onFocusReturnTargetFocus,
}))

const menuContext: DropdownMenuContextValue = markRaw({
  closeMenu,
  drillIn,
  focusRegion: regions.focusRegion,
  moveDialogTab: regions.moveDialogTab,
  hasRegions,
  isOpen,
  menuLabel,
  menuSize,
})

const paintedStyle = computed(() => [surfaceStyle.value, attrs.style as CSSProperties])
const menuBindings = computed(() => ({
  dir: menuDir.value,
  ...forwardedAttrs.value,
  ...press.menuProps,
}))

provide(dropdownMenuFrameKey, reactive({
  isSheet,
  hasSheetIntent,
  onSheetSettled,
  sheetOpen,
  sheetLabel,
  hasRegions,
  isOpen,
  isDrilled,
  isShrinking: touchGrow.isShrinking,
  hasOverflow,
  regionFocus,
  surfaceId,
  dialogId,
  dialogLabel,
  // 抽屉视图显示时，那一层才是唯一的菜单：外面这个盒子不再是菜单，也不再有名字。
  menuRole: computed(() => (isDrilled.value ? 'none' : 'menu')),
  menuAriaLabel: computed(() => (isDrilled.value ? undefined : menuAriaLabel.value)),
  menuAriaLabelledBy: computed(() => (isDrilled.value ? undefined : menuAriaLabelledBy.value)),
  menuDir,
  forwardedAttrs,
  menuBindings,
  surfaceClass: computed(() => attrs.class),
  surfaceStyle: paintedStyle,
  placement: computed(() => position.value.placement),
  teleportTarget,
  items: computed(() => props.items),
  menuContext,
  regions,
  setSurface: (element: unknown) => assignElement(surfaceRef, element),
  setPopover: (element: unknown) => assignElement(popoverRef, element),
  setHeader: (element: unknown) => assignElement(headerRef, element),
  setFooter: (element: unknown) => assignElement(footerRef, element),
  setHost: assignHost,
  onSurfaceKeydown,
  onSurfaceFocus,
}) as unknown as DropdownMenuFrameState)

onMounted(() => {
  adoption.listen(anchorRef.value)
  if (!isOpen.value)
    return
  layerIsOpen.value = true
  adoption.take(press)
  captureTriggerName()
  menuDir.value = readMenuDirection(anchorRef.value)
  anchorWidth.value = anchorRef.value?.getBoundingClientRect().width ?? 0
})

onBeforeUnmount(() => {
  isUnmounted = true
  cancelInitialFocus()
  detachPosition()
})
</script>

<template>
  <span
    ref="anchorRef"
    class="astryx-dropdown-menu-trigger"
    :data-open="isOpen ? 'true' : undefined"
    @contextmenu="press.triggerProps.onContextmenu"
    @focusin="startSheetLoad(); focusReturn.onFocusReturnTargetFocus()"
    @pointerdown="startSheetLoad(); touchGrow.onTriggerPointerDown($event); press.triggerProps.onPointerdown($event)"
    @pointerenter="onTriggerPointerEnter"
  >
    <slot v-if="slots.trigger" name="trigger" v-bind="triggerProps" />
    <Button
      v-else
      v-bind="buttonProps"
      :id="triggerId"
      :aria-controls="isOpen ? controlsId : undefined"
      :aria-expanded="isOpen"
      :aria-haspopup="popupKind"
      :data-astryx-focus-ring="focusRing"
      :tooltip="isOpen ? undefined : buttonProps.tooltip"
      @click="onTriggerClick"
      @focus="focusReturn.onFocusReturnTargetFocus"
      @keydown="onTriggerKeydown"
    >
      <template v-if="hasChevron" #end>
        <Icon color="inherit" icon="chevronDown" size="sm" />
      </template>
    </Button>
  </span>
  <DropdownMenuFrame>
    <template v-if="slots.header" #header>
      <slot name="header" />
    </template>
    <slot />
    <template v-if="slots.footer" #footer>
      <slot name="footer" />
    </template>
  </DropdownMenuFrame>
</template>
