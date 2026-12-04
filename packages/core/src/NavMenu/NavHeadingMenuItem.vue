<script setup lang="ts">
import type { NavHeadingMenuItemEmits, NavHeadingMenuItemProps, NavHeadingMenuItemSlots } from './types.js'
import { computed, inject, toRaw, useAttrs, useTemplateRef } from 'vue'
import { useFocusAcrossSwap } from '../composables/internal/focusAcrossSwap.js'
import { keepDisabledRowUnfocused } from '../composables/internal/menuActivation.js'
import { hasSlotContent } from '../composables/internal/slotContent.js'
import { readLayerScoped } from '../layer/scopedProvide.js'
import { useLinkComponent } from '../LinkProvider/context.js'
import { isNavigableHref } from '../NavItem/link.js'
import { withholdCallerHandlers } from '../utils/disabledInteraction.js'
import { navMenuCloseKey, navMenuKey } from './context.js'
import '../../styles/nav-menu.css'

defineOptions({ name: 'AstryxNavHeadingMenuItem', inheritAttrs: false })

const props = withDefaults(defineProps<NavHeadingMenuItemProps>(), {
  isDisabled: false,
})

const emit = defineEmits<NavHeadingMenuItemEmits>()
defineSlots<NavHeadingMenuItemSlots>()

const menu = readLayerScoped(navMenuKey)
const closeMenu = inject(navMenuCloseKey, undefined)
const linkComponent = useLinkComponent()
const size = computed(() => menu?.size.value ?? 'md')
const isLink = computed(() => isNavigableHref(props.href, props.isDisabled))
/** 自己的 `as` 优先，其次是 LinkProvider 给的默认链接组件。 */
const customLink = computed(() => props.as ?? linkComponent.value)
const root = computed(() => {
  if (!isLink.value)
    return 'div'
  return customLink.value == null ? 'a' : toRaw(customLink.value)
})

// 禁用的行不跑调用方的任何回调，和原生禁用一样；聚焦、失焦照常交出去。
const attrs = useAttrs()
const rootAttrs = computed(() => withholdCallerHandlers(attrs, props.isDisabled))

// `isDisabled` 一变，根元素就换标签（链接换成 div），焦点跟到新的那一行上。
const rowRef = useTemplateRef<unknown>('row')
useFocusAcrossSwap(() => rowRef.value, null, () => isLink.value)

function onMouseDown(event: MouseEvent): void {
  if (props.isDisabled)
    keepDisabledRowUnfocused(event)
}

function onClick(event: MouseEvent): void {
  if (props.isDisabled) {
    event.preventDefault()
    return
  }
  const preventedBeforeItem = event.defaultPrevented
  emit('click', event)
  if (!preventedBeforeItem && event.defaultPrevented)
    return
  if (menu)
    menu.close()
  else
    closeMenu?.()
}
</script>

<template>
  <component
    :is="root"
    ref="row"
    v-bind="rootAttrs"
    class="astryx-nav-heading-menu-item astryx-nav-menu-item"
    :class="[`astryx-nav-menu-item--${size}`, { 'astryx-nav-menu-item--disabled': isDisabled }]"
    role="menuitem"
    :href="isLink ? href : undefined"
    :to="isLink && customLink != null ? href : undefined"
    :aria-disabled="isDisabled || undefined"
    tabindex="-1"
    @click="onClick"
    @mousedown="onMouseDown"
  >
    <span v-if="iconClass || hasSlotContent($slots.icon)" class="astryx-nav-menu-item__icon" aria-hidden="true">
      <slot name="icon">
        <span v-if="iconClass" class="astryx-nav-menu-item__glyph" :class="iconClass" />
      </slot>
    </span>
    <span class="astryx-nav-menu-item__text">
      <span v-if="hasSlotContent($slots.default)" class="astryx-nav-menu-item__label">
        <slot />
      </span>
      <span v-else class="astryx-nav-menu-item__label">{{ label }}</span>
      <span v-if="description" class="astryx-nav-menu-item__description">{{ description }}</span>
    </span>
  </component>
</template>
