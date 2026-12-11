<script setup lang="ts">
import type { StyleValue } from 'vue'
import type { SideNavItemCollapsible, SideNavItemEmits, SideNavItemProps, SideNavItemSlots } from './types.js'
import { computed, getCurrentInstance, provide, ref, shallowRef, useAttrs, useId, useSlots } from 'vue'
import { hasSlotContent } from '../composables/internal/slotContent.js'
import Icon from '../Icon/Icon.vue'
import { useComponentMessages } from '../locale/context.js'
import { navMessages } from '../locale/messages/nav.js'
import { useCloseMobileDrawer } from '../MobileNav/closeOnActivate.js'
import NavItem from '../NavItem/NavItem.vue'
import NavDisclosure from '../NavMenu/NavDisclosure.vue'
import { SizeProvider } from '../SizeContext/SizeContext.js'
import Tooltip from '../Tooltip/Tooltip.vue'
import { sideNavCollapseKey, sideNavDepthKey, useSideNavCollapse, useSideNavDepth } from './context.js'
import { SIDE_NAV_ROW_ATTRIBUTE } from './railFocus.js'
import '../../styles/side-nav.css'

defineOptions({ name: 'AstryxSideNavItem', inheritAttrs: false })

const props = withDefaults(defineProps<SideNavItemProps>(), {
  collapsible: undefined,
  isDisabled: false,
  isSelected: false,
  size: 'md',
})

const emit = defineEmits<SideNavItemEmits>()
defineSlots<SideNavItemSlots>()
const slots = useSlots()
const attrs = useAttrs()
const accessibleLabel = computed(() => {
  const given = attrs['aria-label']
  if (typeof given === 'string' && given.trim() !== '')
    return given
  return props.label
})
const closeMobileDrawer = useCloseMobileDrawer()
const collapse = useSideNavCollapse()
const parentDepth = useSideNavDepth()
const messages = useComponentMessages({ nav: navMessages })
const instance = getCurrentInstance()
const childrenId = `astryx-side-nav-children-${useId()}`
const labelId = `${childrenId}-label`
const localNested = ref(false)

const config = computed<SideNavItemCollapsible>(() =>
  typeof props.collapsible === 'object' ? props.collapsible : {},
)
const hasChildren = computed(() => hasSlotContent(slots.default))
const sidebarCollapsed = computed(() => collapse.isCollapsed.value)
const hasIcon = computed(() => Boolean(props.iconClass || props.selectedIconClass || hasSlotContent(slots.icon) || hasSlotContent(slots.selectedIcon)))
/** 收起的轨道只画顶层、带图标的行（见 railFocus）。 */
const rowKind = computed(() => hasIcon.value && parentDepth.value === 0 ? 'kept' : 'dropped')
const rowMarker = computed(() => ({ [SIDE_NAV_ROW_ATTRIBUTE]: rowKind.value }))
const canNest = computed(() => hasChildren.value && props.collapsible !== false)
const hasClickListener = computed(() => {
  const vnodeProps = instance?.vnode.props
  return vnodeProps?.onClick != null
})
const splitToggle = computed(() =>
  canNest.value && !sidebarCollapsed.value && (Boolean(props.href) || hasClickListener.value),
)
/** 整行就是展开开关：带下级、没有自己的链接或动作，侧栏也没收起。 */
const isRowExpandToggle = computed(() => canNest.value && !splitToggle.value && !sidebarCollapsed.value)
/** 禁用只管行自己的链接或动作；整行展开开关照样能展开，下级保持可达。 */
const isRowActionDisabled = computed(() => props.isDisabled && !isRowExpandToggle.value)
const nestedCollapsed = computed(() => {
  if (!canNest.value)
    return false
  if (props.collapsible !== undefined && typeof props.collapsible === 'object' && config.value.isCollapsed !== undefined)
    return config.value.isCollapsed
  return localNested.value
})

if (typeof props.collapsible === 'object' && props.collapsible.defaultIsCollapsed)
  localNested.value = true

// 下级只在父项展开，或在收起后的弹出层里出现，所以不再跟随侧栏的图标态。
provide(sideNavCollapseKey, {
  isCollapsed: ref(false),
  isCollapsible: ref(false),
  navId: collapse.navId,
  toggle: () => {},
})
provide(sideNavDepthKey, computed(() => sidebarCollapsed.value ? 0 : parentDepth.value + 1))

const rowStyle = computed<StyleValue>(() => [
  parentDepth.value > 0 && !sidebarCollapsed.value
    ? { '--_side-nav-indent': `calc(${parentDepth.value} * var(--astryx-spacing-6, 24px))` }
    : undefined,
  attrs.style as StyleValue,
])

function setNested(next: boolean): void {
  if (config.value.isCollapsed === undefined)
    localNested.value = next
  config.value.onCollapsedChange?.(next)
}

/**
 * 收起的轨道上带下级的项：键盘把焦点移到它上面时，和叶子项一样显示名字的提示。
 * 悬停打开的是弹出层，不显示提示；弹出层打开时提示收起。
 */
const isGroupLabelShown = shallowRef(false)

function toggleNested(): void {
  setNested(!nestedCollapsed.value)
}

function onActivate(event: MouseEvent): void {
  if (isRowActionDisabled.value) {
    event.preventDefault()
    return
  }
  if (isRowExpandToggle.value) {
    event.preventDefault()
    toggleNested()
    emit('click', event)
    return
  }
  emit('click', event)
  closeMobileDrawer()
}

const toggleLabel = computed(() =>
  nestedCollapsed.value
    ? messages.value.nav.expandItem(props.label)
    : messages.value.nav.collapseItem(props.label),
)
</script>

<template>
  <template v-if="sidebarCollapsed">
    <Tooltip v-if="hasIcon && !hasChildren" :content="label" placement="end">
      <NavItem
        v-bind="{ ...attrs, [SIDE_NAV_ROW_ATTRIBUTE]: 'kept' }"
        block
        is-icon-only
        :style="rowStyle"
        :aria-label="accessibleLabel"
        :as="as"
        :href="href"
        :icon-class="iconClass"
        :is-disabled="isDisabled"
        is-focusable-when-disabled
        :is-selected="isSelected"
        :label="label"
        :rel="rel"
        :selected-icon-class="selectedIconClass"
        :size="size"
        :target="target"
        @click="onActivate"
      >
        <template v-if="hasSlotContent($slots.icon)" #icon>
          <slot name="icon" />
        </template>
        <template v-if="hasSlotContent($slots.selectedIcon)" #selectedIcon>
          <slot name="selectedIcon" />
        </template>
      </NavItem>
    </Tooltip>
    <NavDisclosure
      v-else-if="hasIcon"
      hover
      placement="end"
      alignment="start"
      :label="messages.nav.submenu(label)"
    >
      <template #trigger="{ isOpen, panelId }">
        <Tooltip
          :content="label"
          placement="end"
          :is-open="isGroupLabelShown && !isOpen"
          @open-change="isGroupLabelShown = $event"
        >
          <button
            v-bind="{ ...attrs, [SIDE_NAV_ROW_ATTRIBUTE]: 'kept' }"
            type="button"
            class="astryx-nav-item astryx-nav-item--block astryx-nav-item--icon-only"
            :class="[
              `astryx-nav-item--${size}`,
              { 'astryx-nav-item--selected': isSelected },
            ]"
            :style="rowStyle"
            :aria-expanded="isOpen ? 'true' : 'false'"
            :aria-controls="panelId"
            aria-haspopup="menu"
            :aria-label="accessibleLabel"
            @blur="isGroupLabelShown = false"
          >
            <span class="astryx-nav-item__icon" aria-hidden="true">
              <span v-if="iconClass" class="astryx-nav-item__glyph" :class="isSelected && selectedIconClass ? selectedIconClass : iconClass" />
              <slot v-else name="icon" />
            </span>
          </button>
        </Tooltip>
      </template>
      <template #default>
        <div class="astryx-side-nav-item__popover" role="group" :aria-label="label">
          <div class="astryx-side-nav-item__popover-title">
            {{ label }}
          </div>
          <slot />
        </div>
      </template>
    </NavDisclosure>
  </template>
  <div v-else class="astryx-side-nav-item" v-bind="rowMarker">
    <div class="astryx-side-nav-item__main">
      <!-- 拆开的行：主元素是行自己的动作，按展开按钮时行不画按压，只有按钮自己画（pressNested.ts）。 -->
      <div v-if="splitToggle" class="astryx-nav-item astryx-nav-item--block" :class="[`astryx-nav-item--${size}`, { 'astryx-nav-item--selected': isSelected }]" data-astryx-press-container="">
        <NavItem
          v-bind="attrs"
          data-astryx-press-action=""
          plain
          :style="rowStyle"
          class="astryx-side-nav-item__split"
          :as="as"
          :href="href"
          :icon-class="iconClass"
          :is-disabled="isDisabled"
          is-focusable-when-disabled
          :is-selected="isSelected"
          :label="label"
          :rel="rel"
          :selected-icon-class="selectedIconClass"
          :size="size"
          :target="target"
          @click="onActivate"
        >
          <template v-if="hasSlotContent($slots.icon)" #icon>
            <slot name="icon" />
          </template>
          <template v-if="hasSlotContent($slots.selectedIcon)" #selectedIcon>
            <slot name="selectedIcon" />
          </template>
          <template v-if="hasSlotContent($slots.end)" #end>
            <slot name="end" />
          </template>
        </NavItem>
        <button
          type="button"
          class="astryx-side-nav-item__toggle"
          :aria-expanded="nestedCollapsed ? 'false' : 'true'"
          :aria-controls="childrenId"
          :aria-label="toggleLabel"
          @click.stop="toggleNested"
        >
          <Icon
            icon="chevronDown"
            size="sm"
            class="astryx-side-nav-item__chevron"
            :class="{ 'astryx-side-nav-item__chevron--open': !nestedCollapsed }"
          />
        </button>
      </div>
      <NavItem
        v-else
        v-bind="attrs"
        block
        :as="as"
        :controls="canNest ? childrenId : undefined"
        :style="rowStyle"
        :expanded="canNest ? !nestedCollapsed : undefined"
        :href="href"
        :icon-class="iconClass"
        :is-disabled="isRowActionDisabled"
        is-focusable-when-disabled
        :is-selected="isSelected"
        :label="label"
        :rel="rel"
        :selected-icon-class="selectedIconClass"
        :size="size"
        :target="target"
        @click="onActivate"
      >
        <template v-if="hasSlotContent($slots.icon)" #icon>
          <slot name="icon" />
        </template>
        <template v-if="hasSlotContent($slots.selectedIcon)" #selectedIcon>
          <slot name="selectedIcon" />
        </template>
        <template v-if="hasSlotContent($slots.end) || canNest" #end>
          <slot name="end" />
          <Icon
            v-if="canNest"
            icon="chevronDown"
            size="sm"
            class="astryx-side-nav-item__chevron"
            :class="{ 'astryx-side-nav-item__chevron--open': !nestedCollapsed }"
          />
        </template>
      </NavItem>
      <div v-if="hasSlotContent($slots.actions)" class="astryx-side-nav-item__actions">
        <SizeProvider value="sm">
          <slot name="actions" />
        </SizeProvider>
      </div>
    </div>
    <div
      v-if="hasChildren"
      :id="childrenId"
      class="astryx-side-nav-item__children"
      :class="{ 'astryx-side-nav-item__children--collapsed': nestedCollapsed }"
      role="group"
      :aria-labelledby="labelId"
      :aria-hidden="nestedCollapsed ? 'true' : undefined"
      :inert="nestedCollapsed || undefined"
    >
      <div class="astryx-side-nav-item__children-inner">
        <span :id="labelId" hidden>{{ label }}</span>
        <slot />
      </div>
    </div>
  </div>
</template>
