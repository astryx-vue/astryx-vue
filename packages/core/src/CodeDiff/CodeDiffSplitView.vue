<script setup lang="ts">
import type { CSSProperties, VNodeChild } from 'vue'
import type { CodeDiffMessages } from '../locale/messages/code-diff.js'
import type { HunkCells, LineCell, SplitRow } from './rows.js'
import type { CodeDiffChangeIndicator, CodeDiffLineRef, CodeDiffSide } from './types.js'
import { computed } from 'vue'
import CodeDiffSplitPane from './CodeDiffSplitPane.vue'
import { widestLine } from './input.js'

defineOptions({ name: 'AstryxCodeDiffSplitView' })

const props = defineProps<{
  rows: SplitRow[]
  cells: HunkCells[]
  hasLineNumbers: boolean
  isWrapped: boolean
  changeIndicator: CodeDiffChangeIndicator
  hasChangeBackground: boolean
  hasLineNumberClick: boolean
  digits: number
  messages: CodeDiffMessages
  getAnnotation: (cell: LineCell | null) => VNodeChild | null
}>()

const emit = defineEmits<{
  lineNumberClick: [ref: CodeDiffLineRef, event: MouseEvent]
  toggleFold: [hunkIndex: number]
}>()

const MARKER_WIDTH: Record<CodeDiffChangeIndicator, string> = {
  classic: 'calc(1ch + var(--astryx-spacing-1, 4px) + var(--astryx-spacing-2, 8px))',
  bars: 'var(--astryx-spacing-3, 12px)',
  none: 'calc(var(--astryx-spacing-1, 4px) + var(--astryx-spacing-2, 8px))',
}

const gutterWidth = computed(() => `calc(${props.digits}ch + 2 * var(--astryx-spacing-2, 8px))`)
const columns = computed(() =>
  `${props.hasLineNumbers ? `${gutterWidth.value} ` : ''}${MARKER_WIDTH[props.changeIndicator]} ${props.isWrapped ? 'minmax(0, 1fr)' : '1fr'}`,
)

const items = computed(() =>
  props.rows.map(row =>
    row.type !== 'pair'
      ? { row, oldNote: null, newNote: null }
      : {
          row,
          oldNote: row.old?.line.kind === 'context' ? null : props.getAnnotation(row.old),
          newNote: props.getAnnotation(row.new),
        },
  ),
)

const hasSizer = computed(() => !props.isWrapped)
const sizerText = computed(() =>
  hasSizer.value
    ? widestLine(props.cells.flatMap(hunk => hunk.cells.map(cell => cell.line.content)))
    : '',
)

const rowCount = computed(() =>
  1
  + (hasSizer.value ? 1 : 0)
  + items.value.reduce(
    (count, item) => count + 1 + (item.oldNote != null || item.newNote != null ? 1 : 0),
    0,
  ),
)

const splitStyle = computed<CSSProperties>(() => ({
  gridTemplateRows: `repeat(${rowCount.value}, auto)`,
}))

const paneElements: Record<CodeDiffSide, HTMLDivElement | null> = {
  old: null,
  new: null,
}
let scrollEcho: { side: CodeDiffSide, left: number } | null = null

function registerPane(side: CodeDiffSide, el: HTMLDivElement | null): void {
  paneElements[side] = el
}

function syncPaneScroll(side: CodeDiffSide, event: Event): void {
  const left = (event.currentTarget as HTMLDivElement).scrollLeft
  if (scrollEcho != null && scrollEcho.side === side) {
    const expected = scrollEcho.left
    scrollEcho = null
    if (Math.abs(expected - left) < 1)
      return
  }
  const otherSide: CodeDiffSide = side === 'old' ? 'new' : 'old'
  const other = paneElements[otherSide]
  if (other == null || Math.abs(other.scrollLeft - left) < 1)
    return
  other.scrollLeft = left
  scrollEcho = { side: otherSide, left: other.scrollLeft }
}
</script>

<template>
  <div class="astryx-code-diff__split" :style="splitStyle">
    <CodeDiffSplitPane
      side="old"
      :items="items"
      :has-line-numbers="hasLineNumbers"
      :is-wrapped="isWrapped"
      :change-indicator="changeIndicator"
      :has-change-background="hasChangeBackground"
      :has-line-number-click="hasLineNumberClick"
      :columns="columns"
      :gutter-width="gutterWidth"
      :sizer-text="sizerText"
      :has-sizer="hasSizer"
      :messages="messages"
      :on-register-pane="registerPane"
      :on-pane-scroll="syncPaneScroll"
      @line-number-click="(lineRef, event) => emit('lineNumberClick', lineRef, event)"
      @toggle-fold="hunkIndex => emit('toggleFold', hunkIndex)"
    />
    <CodeDiffSplitPane
      side="new"
      :items="items"
      :has-line-numbers="hasLineNumbers"
      :is-wrapped="isWrapped"
      :change-indicator="changeIndicator"
      :has-change-background="hasChangeBackground"
      :has-line-number-click="hasLineNumberClick"
      :columns="columns"
      :gutter-width="gutterWidth"
      :sizer-text="sizerText"
      :has-sizer="hasSizer"
      :messages="messages"
      :on-register-pane="registerPane"
      :on-pane-scroll="syncPaneScroll"
      @line-number-click="(lineRef, event) => emit('lineNumberClick', lineRef, event)"
      @toggle-fold="hunkIndex => emit('toggleFold', hunkIndex)"
    />
  </div>
</template>
