<script setup lang="ts">
import type { ComponentPublicInstance } from 'vue'
import type { UseTooltipReturn } from './useTooltip.js'
import { computed, shallowRef, watch } from 'vue'
import { useResolvedLayerTeleport } from '../composables/useLayerMountTarget.js'
import LayerContentBoundary from '../layer/LayerContentBoundary.vue'
import { registerLayerSurface } from '../layer/layerSurfacePress.js'
import '../../styles/tooltip.css'

defineOptions({ name: 'AstryxTooltipSurface' })

/**
 * 对应原版 `useTooltip` 返回的 `renderTooltip`：把 hook 管的气泡渲染出来。
 * `Tooltip` 和 `InfoTip` 共用，气泡的挂载位置、样式和鼠标桥接都在这里。
 */
const props = defineProps<{
  /** `useTooltip` 的返回值，气泡的显示状态和定位都读它。 */
  tooltip: UseTooltipReturn
  /** 触发元素，用来决定气泡挂到哪里（对话框里、段落外）。 */
  anchor: HTMLElement | null
  /** 气泡里的文字。需要富文本时用默认插槽。 */
  content?: string
}>()

const target = useResolvedLayerTeleport(computed(() => props.anchor))

// 气泡在第一次显示时才挂上浮层，之后一直留着：一页上几百个提示（表格每行一个）不再
// 各挂一个关着的浮层。挂上之前，触发器的 aria-describedby 指向一份同 id、同内容的隐藏
// 副本，读屏读到的描述不变；副本和气泡不会同时在页面里。
const hasShown = shallowRef(false)
watch(() => props.tooltip.isOpen.value, (open) => {
  if (open)
    hasShown.value = true
}, { immediate: true, flush: 'sync' })

// hook 返回的 ref 对象本来就是给气泡元素写的，不是在改 prop 本身。
const { contentRef } = props.tooltip
function setContentRef(value: Element | ComponentPublicInstance | null): void {
  contentRef.value = value as HTMLElement | null
  // 在气泡里按下只作用于气泡，外面包着触发元素的可点容器不响应。
  registerLayerSurface(value as HTMLElement | null)
}
</script>

<template>
  <Teleport :to="target">
    <!-- eslint-disable-next-line vue-a11y/mouse-events-have-key-events, vue-a11y/no-static-element-interactions -- 气泡上的鼠标事件仅用于指针移入气泡时保持显示；键盘焦点由触发元素的 focusin / focusout 处理。 -->
    <div
      v-if="hasShown"
      v-show="tooltip.isOpen.value"
      :ref="setContentRef"
      class="astryx-tooltip"
      :data-placement="tooltip.resolvedPlacement.value"
      :style="tooltip.contentStyle.value"
      v-bind="tooltip.contentProps.value"
    >
      <LayerContentBoundary>
        <slot>
          {{ content }}
        </slot>
      </LayerContentBoundary>
    </div>
    <div v-else :id="tooltip.id" role="tooltip" class="astryx-tooltip-description" style="display: none">
      <slot>
        {{ content }}
      </slot>
    </div>
  </Teleport>
</template>
