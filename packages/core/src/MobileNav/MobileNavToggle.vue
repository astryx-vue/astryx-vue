<script setup lang="ts">
import type { MobileNavToggleProps } from './types.js'
import { computed } from 'vue'
import { useComponentMessages } from '../locale/context.js'
import { navMessages } from '../locale/messages/nav.js'
import { loadMobileNavDrawer, loadMobileNavOnHover } from './lazyMobileNav.js'
import '../../styles/mobile-nav.css'

defineOptions({ name: 'AstryxMobileNavToggle' })

const props = defineProps<Omit<MobileNavToggleProps, 'isOpen'>>()
const messages = useComponentMessages({ nav: navMessages })
const isOpen = defineModel<boolean>('isOpen', { default: false })
const label = computed(() => props.label || (isOpen.value ? messages.value.nav.close : messages.value.nav.openMenu))

// 第一次表现出打开意图（鼠标或笔悬停、聚焦、按下）就开始加载抽屉，打开时多半已经就绪。
function loadDrawer(): void {
  void loadMobileNavDrawer()
}

function onClick(): void {
  isOpen.value = !isOpen.value
}
</script>

<template>
  <button
    type="button"
    class="astryx-mobile-nav-toggle"
    :aria-label="label"
    :aria-expanded="isOpen ? 'true' : 'false'"
    :aria-controls="controls"
    @click="onClick"
    @focus="loadDrawer"
    @pointerdown="loadDrawer"
    @pointerenter="loadMobileNavOnHover"
  >
    <span class="astryx-mobile-nav-toggle__glyph" :class="{ 'astryx-mobile-nav-toggle__glyph--open': isOpen }" aria-hidden="true" />
  </button>
</template>
