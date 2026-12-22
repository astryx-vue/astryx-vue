<script setup lang="ts">
import type { CSSProperties, VNodeChild } from 'vue'
import type { CodeDiffMessages } from '../locale/messages/code-diff.js'
import type { LineCell, SplitRow } from './rows.js'
import type { CodeDiffChangeIndicator, CodeDiffLineRef, CodeDiffSide } from './types.js'
import { computed, onBeforeUnmount } from 'vue'
import { useScrollableArea } from '../composables/useScrollableArea.js'
import VisuallyHidden from '../VisuallyHidden/VisuallyHidden.vue'
import CodeDiffFold from './CodeDiffFold.vue'
import RenderVNode from './RenderVNode.js'

defineOptions({ name: 'AstryxCodeDiffSplitPane' })

const props = defineProps<{
  side: CodeDiffSide
  items: Array<{ row: SplitRow, oldNote: VNodeChild | null, newNote: VNodeChild | null }>
  hasLineNumbers: boolean
  isWrapped: boolean
  changeIndicator: CodeDiffChangeIndicator
  hasChangeBackground: boolean
  hasLineNumberClick: boolean
  columns: string
  gutterWidth: string
  sizerText: string
  hasSizer: boolean
  messages: CodeDiffMessages
  onRegisterPane: (side: CodeDiffSide, el: HTMLDivElement | null) => void
  onPaneScroll: (side: CodeDiffSide, event: Event) => void
}>()

const emit = defineEmits<{
  lineNumberClick: [ref: CodeDiffLineRef, event: MouseEvent]
  toggleFold: [hunkIndex: number]
}>()

const isOld = computed(() => props.side === 'old')
const label = computed(() => (isOld.value ? props.messages.columnOldCode : props.messages.columnNewCode))

const scroll = useScrollableArea({
  axis: 'inline',
  keyboardAccess: { owner: 'viewport', role: 'group', label: label.value },
  overscroll: 'contain',
})

function setViewport(el: unknown): void {
  scroll.viewport(el)
  props.onRegisterPane(props.side, el instanceof HTMLDivElement ? el : null)
}

onBeforeUnmount(() => {
  props.onRegisterPane(props.side, null)
})

const paneTableStyle = computed<CSSProperties>(() => ({
  'gridTemplateColumns': props.columns,
  '--_diff-gutter-cell': props.gutterWidth,
}))

function lineNumber(cell: LineCell | null): number | null {
  if (cell == null)
    return null
  return isOld.value ? cell.line.oldLineNumber : cell.line.newLineNumber
}

function lineAction(cell: LineCell | null): CodeDiffLineRef | null {
  if (cell == null || cell.ref.side !== props.side || lineNumber(cell) == null)
    return null
  return cell.ref
}

function onLineClick(cell: LineCell | null, event: MouseEvent): void {
  const action = lineAction(cell)
  if (action != null)
    emit('lineNumberClick', action, event)
}

function cellClass(cell: LineCell | null): Record<string, boolean> {
  return {
    'is-added': cell?.line.kind === 'added',
    'is-removed': cell?.line.kind === 'removed',
    'is-filler': cell == null,
  }
}

function diffKind(cell: LineCell | null): string | undefined {
  const kind = cell?.line.kind
  return kind !== 'context' ? kind : undefined
}
</script>

<template>
  <div
    :ref="setViewport"
    v-bind="scroll.viewportAttrs.value"
    class="astryx-code-diff__pane"
    :class="isOld ? 'astryx-code-diff__pane--old' : 'astryx-code-diff__pane--new'"
    :data-pane="side"
    :aria-label="label"
    :style="scroll.viewportStyle.value"
    @scroll="onPaneScroll(side, $event)"
  >
    <div
      :ref="scroll.content"
      role="table"
      class="astryx-code-diff__table astryx-code-diff__pane-table"
      :class="isWrapped ? 'astryx-code-diff__pane-table--wrapped' : 'astryx-code-diff__pane-table--scroll'"
      data-view-mode="split"
      :data-has-line-numbers="hasLineNumbers || undefined"
      :data-change-indicator="changeIndicator"
      :data-change-background="hasChangeBackground ? undefined : 'false'"
      :style="paneTableStyle"
    >
      <div role="row" class="astryx-code-diff__pane-row">
        <div v-if="hasLineNumbers" role="columnheader" class="astryx-code-diff__column-header">
          <VisuallyHidden>{{ isOld ? messages.columnOldLine : messages.columnNewLine }}</VisuallyHidden>
        </div>
        <div role="columnheader" class="astryx-code-diff__column-header">
          <VisuallyHidden>{{ messages.columnChange }}</VisuallyHidden>
        </div>
        <div role="columnheader" class="astryx-code-diff__column-header">
          <VisuallyHidden>{{ label }}</VisuallyHidden>
        </div>
      </div>

      <template v-for="item in items" :key="item.row.key">
        <div v-if="item.row.type === 'hunk'" role="row" class="astryx-code-diff__pane-row">
          <div role="cell" class="astryx-code-diff__hunk astryx-code-diff__pane-span" :class="{ 'astryx-code-diff__code--wrapped': isWrapped }">
            <span v-if="isOld" class="astryx-code-diff__ltr" :class="{ 'astryx-code-diff__hunk-text--sticky': !isWrapped }">
              {{ item.row.header }}
            </span>
            <template v-else>
              <span aria-hidden="true" class="astryx-code-diff__ltr astryx-code-diff__invisible">
                {{ item.row.header }}
              </span>
              <VisuallyHidden>{{ item.row.header }}</VisuallyHidden>
            </template>
          </div>
        </div>

        <div v-else-if="item.row.type === 'fold'" role="row" class="astryx-code-diff__pane-row">
          <div role="cell" class="astryx-code-diff__fold astryx-code-diff__pane-span" :class="{ 'astryx-code-diff__code--wrapped': isWrapped }">
            <CodeDiffFold
              v-if="isOld"
              :changed-lines="item.row.fold.changedLines"
              :is-expanded="item.row.fold.isExpanded"
              :messages="messages"
              :is-sticky="!isWrapped"
              @toggle="emit('toggleFold', item.row.fold.hunkIndex)"
            />
            <template v-else>
              <span aria-hidden="true" inert class="astryx-code-diff__invisible">
                <CodeDiffFold
                  :changed-lines="item.row.fold.changedLines"
                  :is-expanded="item.row.fold.isExpanded"
                  :messages="messages"
                />
              </span>
              <VisuallyHidden>{{ messages.largeChange(item.row.fold.changedLines) }}</VisuallyHidden>
            </template>
          </div>
        </div>

        <template v-else>
          <div
            v-if="(isOld ? item.row.old : item.row.new) == null"
            role="row"
            class="astryx-code-diff__pane-row"
            aria-hidden="true"
          >
            <div v-if="hasLineNumbers" role="cell" class="astryx-code-diff__gutter astryx-code-diff__gutter--old is-filler" />
            <div role="cell" class="astryx-code-diff__marker is-filler" />
            <div role="cell" class="astryx-code-diff__code is-filler" :class="{ 'astryx-code-diff__code--wrapped': isWrapped }" />
          </div>
          <div
            v-else
            role="row"
            class="astryx-code-diff__pane-row"
          >
            <div v-if="hasLineNumbers" role="cell" class="astryx-code-diff__gutter astryx-code-diff__gutter--old" :class="cellClass(isOld ? item.row.old : item.row.new)">
              <button
                v-if="hasLineNumberClick && lineAction(isOld ? item.row.old : item.row.new) != null"
                type="button"
                class="astryx-code-diff__gutter-button"
                data-diff-line-button
                :aria-label="messages.lineNumberButton(side, lineNumber(isOld ? item.row.old : item.row.new)!)"
                @click="onLineClick(isOld ? item.row.old : item.row.new, $event)"
              >
                {{ lineNumber(isOld ? item.row.old : item.row.new) }}
              </button>
              <template v-else>
                {{ lineNumber(isOld ? item.row.old : item.row.new) }}
              </template>
            </div>

            <div role="cell" class="astryx-code-diff__marker" :class="cellClass(isOld ? item.row.old : item.row.new)">
              <template v-if="(isOld ? item.row.old : item.row.new)?.line.kind === 'added'">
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
              <template v-else-if="(isOld ? item.row.old : item.row.new)?.line.kind === 'removed'">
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
            </div>

            <div
              role="cell"
              class="astryx-code-diff__code"
              :class="[cellClass(isOld ? item.row.old : item.row.new), { 'astryx-code-diff__code--wrapped': isWrapped }]"
              :data-diff="diffKind(isOld ? item.row.old : item.row.new)"
            >
              <span class="astryx-code-diff__ltr">
                <template v-for="(group, groupIndex) in (isOld ? item.row.old : item.row.new)?.groups ?? []" :key="groupIndex">
                  <span
                    v-if="group.changed"
                    class="astryx-code-diff__change"
                    data-diff-change
                    :data-kind="(isOld ? item.row.old : item.row.new)?.line.kind"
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
            </div>
          </div>

          <div
            v-if="item.oldNote != null || item.newNote != null"
            role="row"
            class="astryx-code-diff__pane-row"
            :aria-hidden="(isOld ? item.oldNote : item.newNote) == null ? true : undefined"
          >
            <div role="cell" class="astryx-code-diff__annotation astryx-code-diff__pane-span">
              <div v-if="(isOld ? item.oldNote : item.newNote) != null" class="astryx-code-diff__annotation-content">
                <RenderVNode :content="isOld ? item.oldNote : item.newNote" />
              </div>
            </div>
          </div>
        </template>
      </template>

      <div v-if="hasSizer" role="presentation" aria-hidden="true" class="astryx-code-diff__pane-row astryx-code-diff__sizer-row">
        <div class="astryx-code-diff__code astryx-code-diff__sizer">
          <span class="astryx-code-diff__ltr">{{ sizerText }}</span>
        </div>
      </div>
    </div>
  </div>
</template>
