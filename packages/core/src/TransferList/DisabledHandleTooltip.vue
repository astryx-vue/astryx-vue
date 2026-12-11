<script setup lang="ts">
import { nextTick, onMounted, shallowRef } from 'vue'
import Tooltip from '../Tooltip/Tooltip.vue'

/**
 * 禁用的列表里，一行重排手柄的提示和说明：告诉用户这一行为什么不动。
 * 手柄由 core 的 ListItem 画在行尾或行首，所以挂载后去行里找它：取行里最后一个开关按钮，
 * 手柄在行首（`isAtStart`）时取第一个。
 */
defineOptions({ name: 'AstryxTransferListDisabledHandleTooltip' })

const props = defineProps<{
  findRow: () => HTMLElement | null
  content: string
  /** 手柄在行首：对象的 `handle.placement` 为 `'start'`。 */
  isAtStart?: boolean
}>()

const anchor = shallowRef<HTMLElement | null>(null)

onMounted(() => nextTick(() => {
  const toggles = props.findRow()?.querySelectorAll<HTMLElement>('button[aria-pressed]')
  if (toggles == null || toggles.length === 0)
    anchor.value = null
  else
    anchor.value = props.isAtStart === true ? toggles[0]! : toggles[toggles.length - 1]!
}))
</script>

<template>
  <Tooltip v-if="anchor" :anchor="anchor" :content="content" />
</template>
