<script setup lang="ts">
import type { CSSProperties } from 'vue'
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import Kbd from '../Kbd/Kbd.vue'
import { useComponentMessages } from '../locale/context.js'
import { keyboardHintMessages } from '../locale/messages/keyboard-hint.js'
import { placeAnchoredHint } from './internal/anchoredHintPlacement.js'
import '../../styles/keyboard-hint.css'

const props = defineProps<{
  visible: boolean
  anchor: HTMLElement | null
  orientation: 'horizontal' | 'vertical' | 'both'
}>()

const messages = useComponentMessages({ keyboardHint: keyboardHintMessages })
const hint = ref<HTMLElement | null>(null)
const position = ref({ top: 0, insetInlineStart: 0 })

const keys = computed(() => {
  if (props.orientation === 'vertical')
    return ['up', 'down']
  if (props.orientation === 'both')
    return ['left', 'right', 'up', 'down']
  return ['left', 'right']
})

const style = computed<CSSProperties>(() => ({
  top: `${position.value.top}px`,
  insetInlineStart: `${position.value.insetInlineStart}px`,
}))

/** 和上游一致：提示在锚点下方、起始边对齐，放不下时挪回视口，不翻到上方也不居中。 */
function place(): void {
  const anchor = props.anchor
  const element = hint.value
  if (!anchor || !element)
    return
  const view = anchor.ownerDocument.defaultView
  position.value = placeAnchoredHint(
    anchor.getBoundingClientRect(),
    element.getBoundingClientRect().width,
    view?.innerWidth ?? 0,
    getComputedStyle(anchor).direction === 'rtl',
  )
}

watch(() => [props.visible, props.anchor] as const, () => {
  if (!props.visible)
    return
  requestAnimationFrame(() => place())
})

function onScroll(): void {
  if (props.visible)
    place()
}

onMounted(() => {
  window.addEventListener('scroll', onScroll, true)
  window.addEventListener('resize', onScroll)
})

onBeforeUnmount(() => {
  window.removeEventListener('scroll', onScroll, true)
  window.removeEventListener('resize', onScroll)
})
</script>

<template>
  <!-- 提示淡入淡出；关闭时留在原来的锚点旁边淡出，不跟着焦点挪走。 -->
  <Transition name="astryx-keyboard-hint">
    <div
      v-show="visible"
      ref="hint"
      class="astryx-keyboard-hint"
      aria-hidden="true"
      :style="style"
    >
      <span class="astryx-keyboard-hint__keys">
        <Kbd v-for="key in keys" :key="key" :keys="key" />
      </span>
      <span class="astryx-keyboard-hint__label">{{ messages.keyboardHint.navigate }}</span>
    </div>
  </Transition>
</template>
