<script setup lang="ts">
import type { StyleValue } from 'vue'
import type { ListEdge, ListProps, ListSlots } from './types.js'
import { computed, provide, useAttrs, useId, useSlots, useTemplateRef } from 'vue'
import { useDevWarning } from '../composables/useDevWarning.js'
import { listContextKey } from './context.js'
import { useListLayoutUpdates } from './listLayoutUpdates.js'
import { useReorderCommit, useReorderSession } from './reorder/useReorderSession.js'
import '../../styles/list.css'

defineOptions({ name: 'AstryxList', inheritAttrs: false })

const props = withDefaults(defineProps<ListProps>(), {
  density: 'balanced',
  hasDividers: false,
  listStyle: 'none',
  start: 1,
})

defineSlots<ListSlots>()

const CONTROLLED_ATTRS = new Set(['class', 'style', 'role', 'start'])

const attrs = useAttrs()
const slots = useSlots()
const listElement = useTemplateRef<HTMLUListElement | HTMLOListElement>('list')
// 重排会话跟着 `reorderable` 对象来；拖动或重排模式的一步拥有的提交，布局更新不量。
const reorder = useReorderSession(() => props.reorderable, () => listElement.value, `astryx-list-reorder-hint-${useId()}`)
useListLayoutUpdates(() => listElement.value, () => props.animatedLayout, () => reorder.value?.session.ownsCommit() === true)
// 在布局更新之后：放下那一次提交归重排来动。
useReorderCommit(reorder)

const headerId = `astryx-list-header-${useId()}`
const hasHeader = computed(() => slots.header != null || props.header != null)
const tag = computed(() => (props.listStyle === 'decimal' ? 'ol' : 'ul'))
const hasStartAttribute = computed(() => props.listStyle === 'decimal' && props.start !== 1)
const counterStart = computed(() => (hasStartAttribute.value ? `astryx-list ${props.start - 1}` : undefined))

/** The deprecated prop is an alias of `outset`; an explicit `edge` wins over it. */
const edge = computed<ListEdge>(() => props.edge ?? (props.edgeCompensation === 'inline' ? 'outset' : 'padded'))

useDevWarning(
  'List',
  '`edge` and the deprecated `edgeCompensation` are both set; `edge` wins. Remove `edgeCompensation`.',
  () => props.edge != null && props.edgeCompensation != null,
)

provide(listContextKey, {
  density: computed(() => props.density),
  edge,
  edgeCompensation: computed(() => props.edgeCompensation),
  hasDividers: computed(() => props.hasDividers),
  listStyle: computed(() => props.listStyle),
  reorder,
})

const listStyleValue = computed<StyleValue>(() => [
  attrs.style as StyleValue,
  counterStart.value == null ? undefined : { counterReset: counterStart.value },
])

const listAttrs = computed<Record<string, unknown>>(() => {
  const forwarded = Object.fromEntries(
    Object.entries(attrs).filter(([key]) => !CONTROLLED_ATTRS.has(key)),
  )

  return {
    ...forwarded,
    'role': 'list',
    'start': hasStartAttribute.value ? props.start : undefined,
    'data-density': props.density,
    'data-dividers': props.hasDividers || undefined,
    'data-edge': edge.value,
    'data-edge-compensation': props.edgeCompensation,
    'data-list-style': props.listStyle,
    ...(hasHeader.value ? { 'aria-labelledby': headerId } : undefined),
    // 可重排时，把手的位置和占位由重排会话给出（listLayout），没有 `reorderable` 的列表不加载这些代码。
    ...reorder.value?.session.listLayout({
      edge: edge.value,
      density: props.density,
      handle: reorder.value.options.handle,
      hasMarkers: props.listStyle !== 'none',
    }),
  }
})

const element = computed(() => listElement.value)

defineExpose({ element })
</script>

<template>
  <div v-if="hasHeader" class="astryx-list-root">
    <div :id="headerId" class="astryx-list-header">
      <slot name="header">
        {{ header }}
      </slot>
    </div>
    <component
      :is="tag"
      ref="list"
      v-bind="listAttrs"
      class="astryx-list"
      :class="attrs.class"
      :style="listStyleValue"
    >
      <slot />
    </component>
    <component :is="reorder.session.Host" v-if="reorder" :reorder="reorder" />
  </div>
  <component
    :is="tag"
    v-else
    ref="list"
    v-bind="listAttrs"
    class="astryx-list"
    :class="attrs.class"
    :style="listStyleValue"
  >
    <slot />
  </component>
  <component :is="reorder.session.Host" v-if="!hasHeader && reorder" :reorder="reorder" />
</template>
