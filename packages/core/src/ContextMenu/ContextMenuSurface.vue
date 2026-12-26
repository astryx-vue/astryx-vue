<script setup lang="ts">
import type { HTMLAttributes, StyleValue } from 'vue'
import type { MenuDirection } from '../DropdownMenu/menuDirection.js'
import type { ContextMenuItemData, ContextMenuOption, ContextMenuSize } from './types.js'
import { computed, nextTick, onBeforeUnmount, onMounted, useTemplateRef, watch } from 'vue'
import { useDismiss } from '../composables/useDismiss.js'
import { useOverflow } from '../composables/useOverflow.js'
import { MenuBottomSheet } from '../DropdownMenu/lazyMenuBottomSheet.js'
import LayerContentBoundary from '../layer/LayerContentBoundary.vue'
import { usePositionedLayer } from '../layer/usePositionedLayer.js'
import { useScrollbars } from '../Scrollbars/useScrollbars.js'
import ContextMenuItems from './ContextMenuItems.vue'
import { useMenuNav } from './menuNav.js'
import { resetMenuPress, useMenuPress } from './useMenuPress.js'
import '../../styles/context-menu.css'

defineOptions({ name: 'AstryxContextMenuSurface', inheritAttrs: false })

const props = defineProps<{
  menuId: string
  menuName: string
  isOpen: boolean
  isSheet: boolean
  isDrilled: boolean
  size: ContextMenuSize
  menuWidth: number | string | undefined
  menuDir: MenuDirection | undefined
  cursorAnchor: HTMLElement | null
  items: ContextMenuOption[] | undefined
  surfaceClass: HTMLAttributes['class']
  surfaceStyle: StyleValue
  assignHost: (element: unknown) => void
  onClose: (options?: { restoreFocus?: boolean }) => void
  onPopDrillIn: () => boolean
  onSelect: (item: ContextMenuItemData, event: MouseEvent) => void
  onSheetLoadFailure: () => void
  onSheetSettled: () => void
}>()

defineSlots<{
  content?: () => unknown
}>()

const GAP = 0
const DEFAULT_MIN_WIDTH = 160
const panel = useTemplateRef<HTMLElement>('panel')
const anchorRef = computed(() => props.cursorAnchor)
useScrollbars(panel)

const { position, teleportTarget, update: updatePosition } = usePositionedLayer({
  anchor: anchorRef,
  layer: panel,
  isOpen: computed(() => props.isOpen),
  placement: computed(() => 'below' as const),
  alignment: computed(() => 'start' as const),
  gap: GAP,
})

const nav = useMenuNav({
  menuRef: panel,
  onClose: () => props.onClose({ restoreFocus: true }),
})

const hasOverflow = useOverflow(panel, computed(() => props.isOpen))

const menuPress = useMenuPress({
  menuRef: panel,
  isEnabled: () => props.isOpen,
  onDismiss: () => props.onClose(),
})

useDismiss({
  container: panel,
  isEnabled: computed(() => props.isOpen),
  onDismiss: () => props.onClose(),
  onEscape: () => {
    if (props.onPopDrillIn())
      return
    props.onClose({ restoreFocus: true })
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

function focusPanelOrFirstRow(): void {
  if (props.isSheet)
    return
  if (!nav.focusFirst())
    panel.value?.focus({ preventScroll: true })
}

function onSheetOpen(open: unknown): void {
  if (open === false)
    props.onClose()
}

function applyOpenState(next: boolean): void {
  if (next) {
    updatePosition()
    void nextTick(focusPanelOrFirstRow)
    return
  }
  nav.resetTypeahead()
}

watch(() => props.isOpen, applyOpenState)

onMounted(() => {
  if (props.isOpen)
    applyOpenState(true)
})

onBeforeUnmount(() => {
  resetMenuPress()
})

defineExpose({
  containsFocus: () => {
    const active = panel.value?.ownerDocument.activeElement
    return active != null && panel.value?.contains(active) === true
  },
})
</script>

<template>
  <Teleport :to="teleportTarget">
    <Transition name="astryx-context-menu">
      <div
        v-show="isOpen && !isSheet"
        :id="menuId"
        ref="panel"
        :aria-label="isDrilled ? undefined : menuName"
        class="astryx-context-menu"
        :class="surfaceClass"
        :data-overflow="hasOverflow || undefined"
        :data-placement="position.placement"
        :data-size="size"
        :data-width="menuWidth != null ? 'custom' : undefined"
        data-astryx-menu-press
        :dir="menuDir"
        :role="isDrilled ? 'none' : 'menu'"
        :style="[panelStyle, surfaceStyle]"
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
    @load-failure="onSheetLoadFailure"
    @motion-complete="$event === 'exiting' && onSheetSettled()"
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
