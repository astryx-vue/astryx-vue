<script setup lang="ts">
import type { MobileNavProps, MobileNavSlots } from './types.js'
import { onBeforeUnmount, onMounted, watch } from 'vue'
import { loadedMobileNav, loadMobileNavDrawer } from './lazyMobileNav.js'

/**
 * AppShell 和 TopNav 在窄屏上渲染的抽屉位。抽屉加载完之前只放一个空的、关着的
 * `<dialog>`，带抽屉的 id，切换按钮的 aria-controls 仍指向一个真实元素。
 * 加载前就发出的打开在抽屉挂上后照常打开；加载失败就撤回这次打开。内部组件。
 */
defineOptions({ name: 'AstryxMobileNavDrawer', inheritAttrs: false })

const props = defineProps<Pick<MobileNavProps, 'id'>>()
const emit = defineEmits<{ openChange: [isOpen: boolean] }>()
defineSlots<MobileNavSlots>()

const isOpen = defineModel<boolean>('isOpen', { default: false })

// 打开请求（受控或不受控）触发加载。只在浏览器里跑：服务端渲染和水合时一直是占位。
// 这一轮结束后（抽屉已关、又换了请求）才回来的结果不再处理，不会去关一个已经关着的抽屉。
let cancelPending: (() => void) | null = null

function requestDrawer(open: boolean): void {
  cancelPending?.()
  cancelPending = null
  if (!open || loadedMobileNav.value)
    return
  let isCurrent = true
  cancelPending = () => {
    isCurrent = false
  }
  void loadMobileNavDrawer().then((isLoaded) => {
    if (!isCurrent || isLoaded)
      return
    isOpen.value = false
    emit('openChange', false)
  })
}

watch(isOpen, requestDrawer)
onMounted(() => requestDrawer(isOpen.value))
onBeforeUnmount(() => cancelPending?.())

function onOpenChange(open: boolean): void {
  emit('openChange', open)
}
</script>

<template>
  <component
    :is="loadedMobileNav"
    v-if="loadedMobileNav"
    v-bind="$attrs"
    :id="props.id"
    v-model:is-open="isOpen"
    @open-change="onOpenChange"
  >
    <template v-if="$slots.header" #header>
      <slot name="header" />
    </template>
    <slot />
  </component>
  <dialog v-else :id="props.id" />
</template>
