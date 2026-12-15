<script setup lang="ts">
import type { DateRange, DateRangePreset } from './types.js'
import { computed } from 'vue'
import { isSameRange } from '../composables/useDateRange.js'
import { useComponentMessages } from '../locale/context.js'
import { dateRangeInputMessages } from '../locale/messages/date-range-input.js'

/** 一组快捷范围按钮：弹层里是日历旁边的一列，底部面板里是标题下面横着滚的一行。 */
const props = withDefaults(defineProps<{
  presets: readonly DateRangePreset[]
  /** 当前显示的范围：和它相同的那个预设标成当前项。 */
  current?: DateRange | null
  layout?: 'column' | 'row'
  /** 字段不可用：每个预设都不可用。 */
  isDisabled?: boolean
  isRangeAllowed: (range: DateRange) => boolean
}>(), {
  current: null,
  layout: 'column',
  isDisabled: false,
})

const emit = defineEmits<{
  select: [range: DateRange]
}>()

const messages = useComponentMessages({ dateRangeInput: dateRangeInputMessages })

const items = computed(() => props.presets.map((preset) => {
  const range = preset.getRange()
  return {
    label: preset.label,
    range,
    isCurrent: isSameRange(range, props.current),
    isDisabled: props.isDisabled || !props.isRangeAllowed(range),
  }
}))
</script>

<template>
  <div class="astryx-date-range-presets" :data-layout="layout" role="group" :aria-label="messages.dateRangeInput.presetDateRanges">
    <button
      v-for="item in items" :key="item.label" type="button" class="astryx-date-range-preset"
      :aria-current="item.isCurrent ? 'true' : undefined"
      :aria-disabled="item.isDisabled || undefined"
      @click="item.isDisabled || emit('select', item.range)"
    >
      {{ item.label }}
    </button>
  </div>
</template>
