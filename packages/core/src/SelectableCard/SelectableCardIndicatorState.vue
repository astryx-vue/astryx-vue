<script setup lang="ts">
import type { SelectableCardIndicatorStateSlots, SelectableCardIndicatorStateValue } from './types.js'
import { onBeforeUnmount, onMounted, shallowRef, watch } from 'vue'
import { readLayerScoped } from '../layer/scopedProvide.js'
import { observeContent } from '../utils/sharedMutationObserver.js'
import { selectableCardPartsKey } from './selectableCardParts.js'

defineOptions({ name: 'AstryxSelectableCardIndicatorState' })
defineSlots<SelectableCardIndicatorStateSlots>()

const parts = readLayerScoped(selectableCardPartsKey)
const isHovered = shallowRef(false)
const isFocused = shallowRef(false)
const index = shallowRef<number | undefined>(undefined)

let cleanup: (() => void) | undefined

function attach(): void {
  cleanup?.()
  cleanup = undefined
  if (parts == null) {
    isHovered.value = false
    isFocused.value = false
    index.value = undefined
    return
  }
  const card = parts.cardRef.value
  const input = parts.inputRef.value
  const group = parts.groupRef.value
  if (card == null || input == null)
    return

  const place = (): void => {
    if (group == null || !(input instanceof HTMLInputElement)) {
      if (index.value !== undefined)
        index.value = undefined
      return
    }
    const members = [...group.querySelectorAll<HTMLInputElement>('input')]
      .filter(peer => peer.name === input.name && peer.type !== 'hidden')
    const at = members.indexOf(input)
    const next = at < 0 ? undefined : at
    if (index.value !== next)
      index.value = next
  }

  let hoverPointer: number | null = null
  const onEnter = (event: PointerEvent): void => {
    // 触摸无法悬停，仅鼠标和手写笔设置 hover 状态。
    if (event.pointerType === 'mouse' || event.pointerType === 'pen') {
      hoverPointer = event.pointerId
      if (!isHovered.value)
        isHovered.value = true
    }
  }
  const onLeave = (event: PointerEvent): void => {
    if (event.pointerId === hoverPointer) {
      hoverPointer = null
      if (isHovered.value)
        isHovered.value = false
    }
  }
  const onFocus = (): void => {
    if (!isFocused.value)
      isFocused.value = true
  }
  const onBlur = (): void => {
    if (isFocused.value)
      isFocused.value = false
  }

  card.addEventListener('pointerenter', onEnter)
  card.addEventListener('pointerleave', onLeave)
  input.addEventListener('focus', onFocus)
  input.addEventListener('blur', onBlur)
  place()
  isFocused.value = input.matches?.(':focus') ?? false
  const stopMoves = group == null ? undefined : observeContent(group, place)

  cleanup = () => {
    card.removeEventListener('pointerenter', onEnter)
    card.removeEventListener('pointerleave', onLeave)
    input.removeEventListener('focus', onFocus)
    input.removeEventListener('blur', onBlur)
    stopMoves?.()
  }
}

onMounted(() => {
  attach()
  if (parts != null) {
    watch([parts.cardRef, parts.inputRef, parts.groupRef], () => attach())
  }
})

onBeforeUnmount(() => {
  cleanup?.()
  cleanup = undefined
})

function stateValue(): SelectableCardIndicatorStateValue {
  return {
    isHovered: isHovered.value,
    isFocused: isFocused.value,
    index: index.value,
  }
}
</script>

<template>
  <span class="astryx-selectable-card__indicator-state">
    <slot v-bind="stateValue()" />
  </span>
</template>
