<script setup lang="ts">
import type { SideNavHeadingProps, SideNavHeadingSlots } from './types.js'
import { computed, provide, useAttrs, useSlots } from 'vue'
import { hasSlotContent } from '../composables/internal/slotContent.js'
import { holdMenuTouchOutside } from '../layer/inputHold.js'
import { useLinkComponent } from '../LinkProvider/context.js'
import { resolveNavRoot, safeNavHref } from '../NavItem/link.js'
import { navDisclosureTouchOutsideHoldKey } from '../NavMenu/context.js'
import NavDisclosure from '../NavMenu/NavDisclosure.vue'
import NavHeadingSurface from '../NavMenu/NavHeadingSurface.vue'
import Tooltip from '../Tooltip/Tooltip.vue'
import { useSideNavCollapse } from './context.js'
import '../../styles/side-nav.css'

// 调用方的属性落在标题自己的根上（收起时是那个只有图标的控件），不落在提示气泡的包裹层上。
defineOptions({ name: 'AstryxSideNavHeading', inheritAttrs: false })

const props = defineProps<SideNavHeadingProps>()
defineSlots<SideNavHeadingSlots>()
const slots = useSlots()
const attrs = useAttrs()
provide(navDisclosureTouchOutsideHoldKey, holdMenuTouchOutside)
/** 收起后只有图标的控件保留自己的角色，名字只来自 `heading`。 */
const collapsedAttrs = computed(() => {
  const { 'role': _role, 'aria-labelledby': _labelledby, 'aria-label': _label, ...rest } = attrs
  return rest
})
const collapse = useSideNavCollapse()
const linkComponent = useLinkComponent()
const collapsed = computed(() => collapse.isCollapsed.value)
const hasIcon = computed(() => hasSlotContent(slots.icon))
const hasMenu = computed(() => slots.menu != null)
/** 自己的 `as` 优先，其次是 LinkProvider 给的默认链接组件。 */
const customLink = computed(() => props.as ?? linkComponent.value)
const safeHeadingHref = computed(() => safeNavHref(props.headingHref))
const linkRoot = computed(() => resolveNavRoot(safeHeadingHref.value, false, customLink.value))
</script>

<template>
  <Tooltip v-if="collapsed && hasIcon" :content="heading" placement="end">
    <NavDisclosure v-if="hasMenu" hover placement="end" :label="heading">
      <template #trigger="{ isOpen, panelId }">
        <button
          v-bind="collapsedAttrs"
          type="button"
          class="astryx-side-nav-heading astryx-side-nav-heading--collapsed"
          :aria-label="heading"
          :aria-expanded="isOpen ? 'true' : 'false'"
          :aria-controls="panelId"
          aria-haspopup="menu"
        >
          <span class="astryx-side-nav-heading__icon">
            <slot name="icon" />
          </span>
        </button>
      </template>
      <template #default="{ close, focusRequest }">
        <div class="astryx-side-nav-heading__menu">
          <slot name="menu" :close="close" :focus-request="focusRequest" />
        </div>
      </template>
    </NavDisclosure>
    <component
      :is="linkRoot"
      v-else-if="safeHeadingHref"
      v-bind="collapsedAttrs"
      class="astryx-side-nav-heading astryx-side-nav-heading--collapsed"
      :href="safeHeadingHref"
      :to="customLink != null ? safeHeadingHref : undefined"
      :aria-label="heading"
    >
      <span class="astryx-side-nav-heading__icon">
        <slot name="icon" />
      </span>
    </component>
    <div v-else v-bind="collapsedAttrs" class="astryx-side-nav-heading astryx-side-nav-heading--collapsed">
      <span class="astryx-side-nav-heading__icon">
        <slot name="icon" />
      </span>
    </div>
  </Tooltip>

  <NavHeadingSurface
    v-else
    v-bind="attrs"
    kind="side"
    :as="as"
    :heading="heading"
    :heading-href="headingHref"
    :logo-label="logoLabel"
    :subheading="subheading"
    :subheading-href="subheadingHref"
    :superheading="superheading"
    :superheading-href="superheadingHref"
  >
    <template v-if="hasIcon" #icon>
      <slot name="icon" />
    </template>
    <template v-if="hasSlotContent(slots.end)" #end>
      <slot name="end" />
    </template>
    <template v-if="hasMenu" #menu="scope">
      <slot name="menu" v-bind="scope" />
    </template>
  </NavHeadingSurface>
</template>
