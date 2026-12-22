<script setup lang="ts">
import type { CSSProperties, VNodeChild } from 'vue'
import type { CodeDiffMessages } from '../locale/messages/code-diff.js'
import type { LineCell, UnifiedRow } from './rows.js'
import type { CodeDiffChangeIndicator, CodeDiffLineRef, CodeDiffSide } from './types.js'
import { computed } from 'vue'
import VisuallyHidden from '../VisuallyHidden/VisuallyHidden.vue'
import CodeDiffFold from './CodeDiffFold.vue'
import RenderVNode from './RenderVNode.js'

defineOptions({ name: 'AstryxCodeDiffUnifiedTable' })

const props = defineProps<{
  rows: UnifiedRow[]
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

const columns = computed(() => (props.hasLineNumbers ? 2 : 0) + 2)
const tableStyle = computed<CSSProperties>(() => ({
  '--astryx-code-diff-gutter-width': `${props.digits}ch`,
  '--_diff-gutter-cell': `calc(${props.digits}ch + 2 * var(--astryx-spacing-2, 8px))`,
}))

function lineNumber(cell: LineCell, side: CodeDiffSide): number | null {
  return side === 'old' ? cell.line.oldLineNumber : cell.line.newLineNumber
}

function lineAction(cell: LineCell, side: CodeDiffSide): CodeDiffLineRef | null {
  if (cell.ref.side !== side || lineNumber(cell, side) == null)
    return null
  return cell.ref
}

function onLineClick(cell: LineCell, side: CodeDiffSide, event: MouseEvent): void {
  const action = lineAction(cell, side)
  if (action != null)
    emit('lineNumberClick', action, event)
}

function cellClass(cell: LineCell): Record<string, boolean> {
  return {
    'is-added': cell.line.kind === 'added',
    'is-removed': cell.line.kind === 'removed',
  }
}

function diffKind(cell: LineCell): string | undefined {
  return cell.line.kind !== 'context' ? cell.line.kind : undefined
}
</script>

<template>
  <table
    class="astryx-code-diff__table"
    :class="{ 'astryx-code-diff__table--wrapped': isWrapped }"
    data-view-mode="unified"
    :data-has-line-numbers="hasLineNumbers || undefined"
    :data-change-indicator="changeIndicator"
    :data-change-background="hasChangeBackground ? undefined : 'false'"
    :style="tableStyle"
  >
    <colgroup>
      <template v-if="hasLineNumbers">
        <col class="astryx-code-diff__gutter-col">
        <col class="astryx-code-diff__gutter-col">
      </template>
      <col class="astryx-code-diff__marker-col">
      <col>
    </colgroup>
    <thead>
      <tr>
        <th v-if="hasLineNumbers" scope="col" class="astryx-code-diff__column-header">
          <VisuallyHidden>{{ messages.columnOldLine }}</VisuallyHidden>
        </th>
        <th v-if="hasLineNumbers" scope="col" class="astryx-code-diff__column-header">
          <VisuallyHidden>{{ messages.columnNewLine }}</VisuallyHidden>
        </th>
        <th scope="col" class="astryx-code-diff__column-header">
          <VisuallyHidden>{{ messages.columnChange }}</VisuallyHidden>
        </th>
        <th scope="col" class="astryx-code-diff__column-header">
          <VisuallyHidden>{{ messages.columnCode }}</VisuallyHidden>
        </th>
      </tr>
    </thead>
    <tbody>
      <template v-for="row in rows" :key="row.key">
        <tr v-if="row.type === 'hunk'">
          <td :colspan="columns" class="astryx-code-diff__hunk">
            <span class="astryx-code-diff__ltr" :class="{ 'astryx-code-diff__hunk-text--sticky': !isWrapped }">
              {{ row.header }}
            </span>
          </td>
        </tr>
        <tr v-else-if="row.type === 'fold'">
          <td :colspan="columns" class="astryx-code-diff__fold">
            <CodeDiffFold
              :changed-lines="row.fold.changedLines"
              :is-expanded="row.fold.isExpanded"
              :messages="messages"
              :is-sticky="!isWrapped"
              @toggle="emit('toggleFold', row.fold.hunkIndex)"
            />
          </td>
        </tr>
        <template v-else>
          <tr>
            <td v-if="hasLineNumbers" class="astryx-code-diff__gutter astryx-code-diff__gutter--old" :class="cellClass(row.cell)">
              <button
                v-if="hasLineNumberClick && lineAction(row.cell, 'old') != null"
                type="button"
                class="astryx-code-diff__gutter-button"
                data-diff-line-button
                :aria-label="messages.lineNumberButton('old', lineNumber(row.cell, 'old')!)"
                @click="onLineClick(row.cell, 'old', $event)"
              >
                {{ lineNumber(row.cell, 'old') }}
              </button>
              <template v-else>
                {{ lineNumber(row.cell, 'old') }}
              </template>
            </td>
            <td v-if="hasLineNumbers" class="astryx-code-diff__gutter astryx-code-diff__gutter--new" :class="cellClass(row.cell)">
              <button
                v-if="hasLineNumberClick && lineAction(row.cell, 'new') != null"
                type="button"
                class="astryx-code-diff__gutter-button"
                data-diff-line-button
                :aria-label="messages.lineNumberButton('new', lineNumber(row.cell, 'new')!)"
                @click="onLineClick(row.cell, 'new', $event)"
              >
                {{ lineNumber(row.cell, 'new') }}
              </button>
              <template v-else>
                {{ lineNumber(row.cell, 'new') }}
              </template>
            </td>
            <td class="astryx-code-diff__marker" :class="cellClass(row.cell)">
              <template v-if="row.cell.line.kind === 'added'">
                <span v-if="changeIndicator === 'classic'" aria-hidden="true">+</span>
                <span
                  v-else-if="changeIndicator === 'bars'"
                  aria-hidden="true"
                  class="astryx-code-diff__bar astryx-code-diff__bar--added"
                />
                <span
                  v-else
                  aria-hidden="true"
                  class="astryx-code-diff__bar astryx-code-diff__bar--added astryx-code-diff__bar--forced"
                />
                <VisuallyHidden>{{ messages.added }}</VisuallyHidden>
              </template>
              <template v-else-if="row.cell.line.kind === 'removed'">
                <span v-if="changeIndicator === 'classic'" aria-hidden="true">-</span>
                <span
                  v-else-if="changeIndicator === 'bars'"
                  aria-hidden="true"
                  class="astryx-code-diff__bar astryx-code-diff__bar--removed"
                />
                <span
                  v-else
                  aria-hidden="true"
                  class="astryx-code-diff__bar astryx-code-diff__bar--removed astryx-code-diff__bar--forced"
                />
                <VisuallyHidden>{{ messages.removed }}</VisuallyHidden>
              </template>
            </td>
            <td
              class="astryx-code-diff__code"
              :class="[cellClass(row.cell), { 'astryx-code-diff__code--wrapped': isWrapped }]"
              :data-diff="diffKind(row.cell)"
            >
              <span class="astryx-code-diff__ltr">
                <template v-for="(group, groupIndex) in row.cell.groups" :key="groupIndex">
                  <span
                    v-if="group.changed"
                    class="astryx-code-diff__change"
                    data-diff-change
                    :data-kind="row.cell.line.kind"
                  >
                    <template v-for="(part, partIndex) in group.parts" :key="partIndex">
                      <span v-if="part.type != null" :class="`astryx-token-${part.type}`">{{ part.text }}</span>
                      <template v-else>{{ part.text }}</template>
                    </template>
                  </span>
                  <template v-else>
                    <template v-for="(part, partIndex) in group.parts" :key="partIndex">
                      <span v-if="part.type != null" :class="`astryx-token-${part.type}`">{{ part.text }}</span>
                      <template v-else>{{ part.text }}</template>
                    </template>
                  </template>
                </template>
              </span>
            </td>
          </tr>
          <tr v-if="getAnnotation(row.cell) != null">
            <td :colspan="columns" class="astryx-code-diff__annotation">
              <div class="astryx-code-diff__annotation-content">
                <RenderVNode :content="getAnnotation(row.cell)" />
              </div>
            </td>
          </tr>
        </template>
      </template>
    </tbody>
  </table>
</template>
