<script setup lang="ts">
/**
 * 重排模式提示里的一个按钮。不进 Tab 顺序，按下时不抢焦点（焦点留在手柄上），
 * 粗指针下有放大的热区。不可用的按钮用 `aria-disabled`、照样能被读屏聚焦，按下什么都不做：
 * 原生 `disabled` 会把读屏在提示里的焦点丢回页面。
 */
import { useTemplateRef } from 'vue'
import { useTouchHitArea } from '../../composables/internal/useTouchHitArea.js'

const props = defineProps<{ label?: string, isText?: boolean, isDisabled?: boolean }>()
const emit = defineEmits<{ press: [] }>()

const button = useTemplateRef<HTMLButtonElement>('button')
useTouchHitArea(button, true)
</script>

<template>
  <button
    ref="button"
    type="button"
    tabindex="-1"
    class="astryx-list-reorder-hint__button astryx-touch-hit-area"
    :data-text="isText || undefined"
    :aria-label="label"
    :aria-disabled="isDisabled || undefined"
    @pointerdown.prevent
    @mousedown.prevent
    @click="props.isDisabled || emit('press')"
  >
    <slot />
  </button>
</template>
