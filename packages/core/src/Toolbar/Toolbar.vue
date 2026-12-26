<script setup lang="ts">
import type { ToolbarProps, ToolbarSlots } from './types.js'
import { computed, onBeforeUnmount, ref, useSlots, watch } from 'vue'
import { useListFocus } from '../composables/useListFocus.js'
import Section from '../Section/Section.vue'
import { provideSize } from '../SizeContext/SizeContext.js'
import { observeResizeAfterLayout } from '../utils/sharedResizeObserver.js'
import '../../styles/toolbar.css'

defineOptions({ name: 'AstryxToolbar' })

const props = withDefaults(defineProps<ToolbarProps>(), {
  gap: 1,
  orientation: 'horizontal',
  size: 'md',
  variant: 'transparent',
})

defineSlots<ToolbarSlots>()

/** 三条道换行后不再共用一条水平带：有的道顶部落在别的道底部之下。空道没有高度，和每一行共用。 */
function lanesHaveWrapped(row: Element): boolean {
  const boxes = [...row.children]
    .slice(0, 3)
    .map(lane => lane.getBoundingClientRect())
    .filter(box => box.height > 0)
  return boxes.length > 1 && Math.max(...boxes.map(box => box.top)) >= Math.min(...boxes.map(box => box.bottom))
}

const slots = useSlots()
const hasCenter = computed(() => slots.center != null)
const gapToken = computed(() => String(props.gap).replace('.', '-'))
const { listRef, handleKeyDown, handleFocus } = useListFocus({
  boundarySelector: '[role="toolbar"], [role="menu"], [role="dialog"], [popover]',
  hasHomeEnd: true,
  hasRovingTabIndex: true,
  itemSelector: 'a[href], button:not([disabled]), input:not([disabled]):not([type="hidden"]), select:not([disabled]), textarea:not([disabled])',
  hasCaretGuard: true,
  // 全是禁用控件的只读工具栏也保留一个 Tab 停靠点。原生禁用的控件选择器已经排除，剩下的禁用 Button 可聚焦。
  hasDisabledTabStop: true,
  reachesDisabledItems: true,
  keepsDisabledStop: true,
  orientation: () => (props.orientation === 'vertical' ? 'vertical' : 'horizontal'),
  wrap: true,
})
void listRef.value

// 底部分隔线时，标签的指示条穿过块向内边距落到分隔线上。这只在几条道共用一行时才对，
// 换行后指示条留在标签上。换行是排版之后才知道的，在尺寸观察里报告，所以挂载时不读道的盒子。
// 尺寸观察的通知在绘制之前到，更新也在绘制之前落地，换了行的工具栏第一帧就把指示条留在标签上。
const isWrapped = ref(false)
const watchesWrap = computed(() => hasCenter.value && props.dividers?.includes('bottom') === true)
watch([listRef, watchesWrap], ([row, watching], _previous, onCleanup) => {
  isWrapped.value = false
  if (row == null || !watching)
    return
  const measure = (): void => {
    isWrapped.value = lanesHaveWrapped(row)
  }
  const stop = observeResizeAfterLayout(row, measure)
  if (stop == null)
    measure()
  else
    onCleanup(stop)
}, { flush: 'post', immediate: true })
onBeforeUnmount(() => {
  isWrapped.value = false
})

// 工具栏里的按钮、输入框、标签页等默认跟着工具栏的尺寸，自己写了 size 的不受影响。
provideSize(() => props.size)

/** 带底部分隔线时，选中标签的指示条要穿过工具栏的块向内边距落到分隔线上。 */
const toolbarStyle = computed(() => ({
  '--astryx-toolbar-gap': `var(--astryx-spacing-${gapToken.value})`,
  '--_tab-indicator-bottom': props.dividers?.includes('bottom') && !isWrapped.value
    ? 'calc(-1 * (var(--astryx-spacing-2, 8px) + 1px))'
    : undefined,
}))
</script>

<template>
  <!--
    和原版一样，工具栏外面套一层 Section：横向内边距来自主题的 section 内边距，
    并抵消父容器（Card、Section）的内边距；底色和分隔线也由 Section 画。
  -->
  <Section :variant="variant" :padding-block="2" :dividers="dividers">
    <!-- eslint-disable-next-line vue-a11y/no-static-element-interactions -- role="toolbar" 的焦点在内部控件上循环，容器只接收冒泡的方向键。 -->
    <div
      ref="listRef"
      class="astryx-toolbar"
      :class="[
        `astryx-toolbar--${size}`,
        `astryx-toolbar--${orientation}`,
        {
          'astryx-toolbar--centered': $slots.center,
          'astryx-toolbar--two-lane': $slots.start && $slots.end && !$slots.center && orientation !== 'vertical',
        },
      ]"
      role="toolbar"
      :aria-label="label"
      :aria-orientation="orientation"
      :style="toolbarStyle"
      @focusin="handleFocus"
      @keydown="handleKeyDown"
    >
      <div v-if="$slots.start" class="astryx-toolbar__slot astryx-toolbar__slot--start">
        <slot name="start" />
      </div>
      <div v-if="$slots.center" class="astryx-toolbar__slot astryx-toolbar__slot--center">
        <slot name="center" />
      </div>
      <div v-if="$slots.end" class="astryx-toolbar__slot astryx-toolbar__slot--end">
        <slot name="end" />
      </div>
    </div>
  </Section>
</template>
