<script setup lang="ts">
import { inject, onMounted, ref } from 'vue'
import LayerContentBoundary from '../layer/LayerContentBoundary.vue'
import DropdownMenuBranch from './DropdownMenuBranch.vue'
import { dropdownMenuFrameKey } from './frame.js'
import { MenuBottomSheet } from './lazyMenuBottomSheet.js'
import { DropdownMenuItems } from './renderItems.js'
import '../../styles/dropdown-menu.css'

defineOptions({ name: 'AstryxDropdownMenuFrame' })

defineSlots<{
  default?: () => unknown
  header?: () => unknown
  footer?: () => unknown
}>()
const frame = inject(dropdownMenuFrameKey)
if (frame == null)
  throw new Error('DropdownMenuFrame must render inside DropdownMenu')

// SSR 和水合的第一帧都不挂异步面板；关闭的面板本来就没有可见内容。
const isClient = ref(false)
onMounted(() => {
  isClient.value = true
})

const SHEET_ROW_SELECTOR = '[role="menuitem"], [role="menuitemcheckbox"], [role="menuitemradio"], button, a'

/**
 * 底部面板打开后，触发器上按住未松开的 Enter 会向首行连发重复事件。
 * 仅拦截行自身动作按钮的自动重复，保留行内嵌入控件的按键行为。
 */
function onSheetKeydown(event: KeyboardEvent): void {
  if (event.key === 'Enter' && event.repeat && event.target instanceof Element) {
    const action = event.target.closest(SHEET_ROW_SELECTOR)
    const isMenuRow = action != null && action.matches('[role="menuitem"], [role="menuitemcheckbox"], [role="menuitemradio"]')
    const isDirectListAction = action != null && action.parentElement === action.closest('li')
    if (isMenuRow || isDirectListAction) {
      event.preventDefault()
      return
    }
    if (event.target.closest('input, textarea, select, button, a') != null)
      return
  }
  frame?.onSurfaceKeydown(event)
}
</script>

<template>
  <MenuBottomSheet
    v-if="frame.isSheet && frame.hasSheetIntent && isClient"
    v-model:is-open="frame.sheetOpen"
    height="hug"
    :label="frame.sheetLabel"
    :padding="2"
    @motion-complete="$event === 'exiting' && frame.onSheetSettled()"
  >
    <LayerContentBoundary>
      <DropdownMenuBranch :value="frame.menuContext">
        <div
          v-if="$slots.header"
          :ref="frame.setHeader"
          class="astryx-dropdown-menu-region"
          @keydown="frame.regions.onRegionKeydown"
        >
          <slot name="header" />
        </div>
        <!-- eslint-disable-next-line vue-a11y/no-static-element-interactions -- 角色动态为 menu，由菜单表面统一接管键盘导航与重复回车保护。 -->
        <div
          :id="frame.surfaceId"
          :ref="frame.setSurface"
          v-bind="frame.menuBindings"
          :aria-labelledby="frame.menuAriaLabelledBy"
          :aria-label="frame.menuAriaLabel"
          class="astryx-dropdown-menu is-sheet"
          :class="frame.surfaceClass"
          :data-overflow="frame.hasOverflow || undefined"
          :role="frame.menuRole"
          tabindex="-1"
          @keydown="onSheetKeydown"
        >
          <div class="astryx-dropdown-menu-tree" :hidden="frame.isDrilled || undefined" :inert="frame.isDrilled || undefined">
            <DropdownMenuItems v-if="frame.items != null" :items="frame.items" />
            <slot v-else />
          </div>
          <div :ref="frame.setHost" class="astryx-dropdown-menu-tree" />
        </div>
        <div
          v-if="$slots.footer"
          :ref="frame.setFooter"
          class="astryx-dropdown-menu-region"
          @keydown="frame.regions.onRegionKeydown"
        >
          <slot name="footer" />
        </div>
      </DropdownMenuBranch>
    </LayerContentBoundary>
  </MenuBottomSheet>
  <Teleport v-else :to="frame.teleportTarget">
    <!-- 手指打开的菜单缩回触发器时，退场在副本上播，浮层自己立即藏起。 -->
    <Transition name="astryx-dropdown-menu" :css="!frame.isShrinking">
      <div
        v-if="frame.hasRegions"
        v-show="frame.isOpen"
        :id="frame.dialogId"
        :ref="frame.setPopover"
        class="astryx-dropdown-menu-popover"
        role="dialog"
        aria-modal="true"
        :aria-label="frame.dialogLabel"
        :dir="frame.menuDir"
        :data-placement="frame.placement"
        :style="frame.surfaceStyle"
      >
        <LayerContentBoundary>
          <DropdownMenuBranch :value="frame.menuContext">
            <div
              v-if="$slots.header"
              :ref="frame.setHeader"
              class="astryx-dropdown-menu-region"
              @keydown="frame.regions.onRegionKeydown"
            >
              <slot name="header" />
            </div>
            <div
              :id="frame.surfaceId"
              :ref="frame.setSurface"
              v-bind="frame.menuBindings"
              :aria-labelledby="frame.menuAriaLabelledBy"
              :aria-label="frame.menuAriaLabel"
              class="astryx-dropdown-menu is-in-frame"
              :class="frame.surfaceClass"
              :data-overflow="frame.hasOverflow || undefined"
              :data-region-focus="frame.regionFocus || undefined"
              :role="frame.menuRole"
              tabindex="0"
              @focus="frame.onSurfaceFocus"
              @keydown="frame.onSurfaceKeydown"
            >
              <div class="astryx-dropdown-menu-tree" :hidden="frame.isDrilled || undefined" :inert="frame.isDrilled || undefined">
                <DropdownMenuItems v-if="frame.items != null" :items="frame.items" />
                <slot v-else />
              </div>
              <div :ref="frame.setHost" class="astryx-dropdown-menu-tree" />
            </div>
            <div
              v-if="$slots.footer"
              :ref="frame.setFooter"
              class="astryx-dropdown-menu-region"
              @keydown="frame.regions.onRegionKeydown"
            >
              <slot name="footer" />
            </div>
          </DropdownMenuBranch>
        </LayerContentBoundary>
      </div>
      <div
        v-else
        v-show="frame.isOpen"
        :id="frame.surfaceId"
        :ref="frame.setSurface"
        v-bind="frame.menuBindings"
        :aria-labelledby="frame.menuAriaLabelledBy"
        :aria-label="frame.menuAriaLabel"
        class="astryx-dropdown-menu"
        :class="frame.surfaceClass"
        :data-placement="frame.placement"
        :data-overflow="frame.hasOverflow || undefined"
        :role="frame.menuRole"
        :style="frame.surfaceStyle"
        tabindex="-1"
        @focus="frame.onSurfaceFocus"
        @keydown="frame.onSurfaceKeydown"
      >
        <LayerContentBoundary>
          <DropdownMenuBranch :value="frame.menuContext">
            <div class="astryx-dropdown-menu-tree" :hidden="frame.isDrilled || undefined" :inert="frame.isDrilled || undefined">
              <DropdownMenuItems v-if="frame.items != null" :items="frame.items" />
              <slot v-else />
            </div>
            <div :ref="frame.setHost" class="astryx-dropdown-menu-tree" />
          </DropdownMenuBranch>
        </LayerContentBoundary>
      </div>
    </Transition>
  </Teleport>
</template>
