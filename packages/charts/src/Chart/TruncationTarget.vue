<script setup lang="ts">
import type { TruncationTargetBox, TruncationTargetRotation } from '../ChartAxis/labelRoom.js'
import { Tooltip } from '@astryx-vue/core'
import { computed } from 'vue'

defineOptions({ name: 'AstryxChartTruncationTarget', inheritAttrs: false })

const props = defineProps<{
  box: TruncationTargetBox
  text: string
  rotation?: TruncationTargetRotation
}>()

const targetStyle = computed<Record<string, string>>(() => {
  const style: Record<string, string> = {
    left: `${props.box.x}px`,
    top: `${props.box.y}px`,
    width: `${props.box.width}px`,
    height: `${props.box.height}px`,
  }
  if (props.rotation && props.rotation.angle !== 0) {
    style.transform = `rotate(${props.rotation.angle}deg)`
    style.transformOrigin = `${props.rotation.originX}px ${props.rotation.originY}px`
  }
  return style
})
</script>

<template>
  <Tooltip
    anchors-on-self
    :content="text"
    :has-hover-indication="false"
    focus-trigger="never"
    touch-trigger="tap"
  >
    <span
      v-bind="$attrs"
      class="astryx-chart__truncation-target"
      :style="targetStyle"
      aria-hidden="true"
    />
  </Tooltip>
</template>
