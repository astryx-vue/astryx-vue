<script setup lang="ts">
import type { TopNavHeadingProps, TopNavHeadingSlots } from './types.js'
import { computed, provide, useSlots } from 'vue'
import { hasSlotContent } from '../composables/internal/slotContent.js'
import { holdMenuTouchOutside } from '../layer/inputHold.js'
import { navDisclosureTouchOutsideHoldKey } from '../NavMenu/context.js'
import NavHeadingSurface from '../NavMenu/NavHeadingSurface.vue'
import '../../styles/top-nav.css'

defineOptions({ name: 'AstryxTopNavHeading' })

const props = defineProps<TopNavHeadingProps>()
defineSlots<TopNavHeadingSlots>()
const slots = useSlots()
provide(navDisclosureTouchOutsideHoldKey, holdMenuTouchOutside)

const headingHref = computed(() => props.headingHref ?? props.href)
</script>

<template>
  <NavHeadingSurface
    kind="top"
    :as="as"
    :heading="heading"
    :heading-href="headingHref"
    :logo-label="logoLabel"
    :subheading="subheading"
    :subheading-href="subheadingHref"
    :superheading="superheading"
    :superheading-href="superheadingHref"
  >
    <template v-if="hasSlotContent(slots.logo) || hasSlotContent(slots.icon)" #icon>
      <slot name="logo" />
      <slot v-if="!hasSlotContent(slots.logo)" name="icon" />
    </template>
    <template v-if="hasSlotContent(slots.end)" #end>
      <slot name="end" />
    </template>
    <template v-if="slots.menu" #menu="scope">
      <slot name="menu" v-bind="scope" />
    </template>
  </NavHeadingSurface>
</template>
