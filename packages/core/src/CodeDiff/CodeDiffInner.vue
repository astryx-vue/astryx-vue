<script setup lang="ts">
import type { CSSProperties, StyleValue, VNodeChild } from 'vue'
import type { TokenColor } from '../Token/types.js'
import type { DiffFileStatus } from './diffTypes.js'
import type { LineCell, SplitRow, UnifiedRow } from './rows.js'
import type { CodeDiffEmits, CodeDiffLineRef, CodeDiffProps, CodeDiffSlots } from './types.js'
import { computed, useAttrs } from 'vue'
import { useCollapsible } from '../Collapsible/useCollapsible.js'
import { useScrollableArea } from '../composables/useScrollableArea.js'
import Icon from '../Icon/Icon.vue'
import Token from '../Token/Token.vue'
import VisuallyHidden from '../VisuallyHidden/VisuallyHidden.vue'
import CodeDiffFold from './CodeDiffFold.vue'
import CodeDiffSplitView from './CodeDiffSplitView.vue'
import CodeDiffUnifiedTable from './CodeDiffUnifiedTable.vue'
import { inferLanguage, readInput, useCodeDiffMessages } from './input.js'
import RenderVNode from './RenderVNode.js'
import { buildCells, buildSplitRows, buildUnifiedRows, refKey } from './rows.js'
import { renderedAnnotation, useDiffFolds } from './useDiffFolds.js'

defineOptions({ name: 'AstryxCodeDiffInner', inheritAttrs: false })

const props = defineProps<Omit<CodeDiffProps, 'syntaxTheme'> & {
  hasLineNumberClick: boolean
  endContentFn?: () => VNodeChild
  annotateFn?: (lineRef: CodeDiffLineRef) => VNodeChild
}>()

const emit = defineEmits<CodeDiffEmits>()
defineSlots<CodeDiffSlots>()
const attrs = useAttrs()
const messages = useCodeDiffMessages()

const rootAttrs = computed(() => {
  const { class: _class, style: _style, ...rest } = attrs
  return rest
})
const rootClass = computed(() => attrs.class)
const rootStyle = computed(() => attrs.style as StyleValue)

// 按 source 字段值记忆解析结果，传入内容相同的新对象时不重复 diff。
const file = computed(() => {
  const source = props.source
  return readInput({
    before: source.before,
    after: source.after,
    patch: source.patch,
    path: source.path,
    oldPath: source.oldPath,
    contextLines: source.contextLines,
  })
})

const path = computed(() => props.source.path ?? file.value.newPath ?? file.value.oldPath)
const language = computed(() => props.language ?? inferLanguage(path.value, props.codeLanguages))
const displayPath = computed(() => {
  if (file.value.status === 'renamed' && file.value.oldPath != null && file.value.newPath != null)
    return messages.value.renamedPath(file.value.oldPath, file.value.newPath)
  return path.value
})

const disclosure = useCollapsible({ isCollapsible: () => props.collapsible ?? true })
const canCollapse = computed(() => disclosure.isEnabled.value && displayPath.value != null)
const isCollapsed = computed(() => canCollapse.value && !disclosure.isOpen.value)
const bodyId = disclosure.regionProps.id

const folds = useDiffFolds(file, () => props.annotateFn)

function getAnnotation(cell: LineCell | null): VNodeChild | null {
  if (cell == null || !folds.notes.value.has(refKey(cell.ref)))
    return null
  // 切换 unified / split 视图时返回新鲜 VNode，避免复用已卸载树中的 VNode 实例导致内容空白。
  return props.annotateFn != null
    ? renderedAnnotation(props.annotateFn(cell.ref))
    : folds.notes.value.get(refKey(cell.ref)) ?? null
}

const cells = computed(() =>
  folds.isFileFolded.value
    ? []
    : buildCells(file.value, language.value, props.inlineHighlight ?? 'word', folds.expandedBlocks.value),
)

const viewMode = computed(() => props.viewMode ?? 'unified')
const unifiedRows = computed<UnifiedRow[]>(() =>
  viewMode.value === 'unified' && !folds.isFileFolded.value ? buildUnifiedRows(file.value, cells.value) : [],
)
const splitRows = computed<SplitRow[]>(() =>
  viewMode.value === 'split' && !folds.isFileFolded.value ? buildSplitRows(file.value, cells.value) : [],
)

const stats = computed(() => {
  let added = 0
  let removed = 0
  let maxLineNumber = 1
  for (const hunk of file.value.hunks) {
    for (const line of hunk.lines) {
      if (line.kind === 'added')
        added++
      else if (line.kind === 'removed')
        removed++
      maxLineNumber = Math.max(maxLineNumber, line.oldLineNumber ?? 0, line.newLineNumber ?? 0)
    }
  }
  return { added, removed, digits: String(maxLineNumber).length }
})

const STATUS_COLORS: Partial<Record<DiffFileStatus, TokenColor>> = {
  added: 'green',
  deleted: 'red',
  renamed: 'blue',
}

const statusColor = computed(() => STATUS_COLORS[file.value.status])
const statusLabel = computed(() => {
  switch (file.value.status) {
    case 'added':
      return messages.value.statusAdded
    case 'deleted':
      return messages.value.statusDeleted
    case 'renamed':
      return messages.value.statusRenamed
    default:
      return null
  }
})

const renderedEndContent = computed<VNodeChild | null>(() => {
  if (props.endContentFn != null)
    return renderedAnnotation(props.endContentFn())
  return renderedAnnotation(props.endContent)
})
const hasHeader = computed(() => displayPath.value != null || renderedEndContent.value != null)

const scrollStyle = computed<CSSProperties>(() => ({
  ...(props.maxHeight == null
    ? {}
    : { maxHeight: typeof props.maxHeight === 'number' ? `${props.maxHeight}px` : props.maxHeight }),
  ...(viewMode.value === 'split' ? { overflowX: 'hidden' } : {}),
}))

const scrollLabel = computed(() => displayPath.value ?? messages.value.label)
const scroll = useScrollableArea({
  axis: 'both',
  keyboardAccess: { owner: 'viewport', role: 'group', label: messages.value.label },
})

function relayLineNumberClick(lineRef: CodeDiffLineRef, event: MouseEvent): void {
  emit('lineNumberClick', lineRef, event)
}
</script>

<template>
  <div
    v-bind="rootAttrs"
    class="astryx-code-diff"
    :class="rootClass"
    :style="rootStyle"
    :data-view-mode="viewMode"
  >
    <div
      v-if="hasHeader"
      class="astryx-code-diff-header"
      :class="{ 'astryx-code-diff-header--divided': !isCollapsed }"
    >
      <button
        v-if="canCollapse"
        type="button"
        class="astryx-code-diff__toggle"
        :aria-expanded="!isCollapsed"
        :aria-controls="bodyId"
        @click="disclosure.toggle()"
      >
        <!-- 折叠时箭头指向行尾；外框负责 RTL 镜像，旋转留在图标自身上。 -->
        <span class="astryx-code-diff__chevron">
          <Icon
            icon="chevronRight"
            size="xsm"
            color="inherit"
            class="astryx-code-diff__chevron-icon"
            :class="{ 'astryx-code-diff__chevron-icon--expanded': !isCollapsed }"
          />
        </span>
        <span class="astryx-code-diff-path">{{ displayPath }}</span>
      </button>
      <span v-else-if="displayPath != null" class="astryx-code-diff-path">{{ displayPath }}</span>

      <Token v-if="statusColor != null && statusLabel != null" size="sm" :color="statusColor" :label="statusLabel" />

      <span v-if="stats.added > 0 || stats.removed > 0" class="astryx-code-diff__stats">
        <span aria-hidden="true" class="astryx-code-diff__stat-added">{{ messages.addedCount(stats.added) }}</span>
        <span aria-hidden="true" class="astryx-code-diff__stat-removed">{{ messages.removedCount(stats.removed) }}</span>
        <VisuallyHidden>{{ messages.stats(stats.added, stats.removed) }}</VisuallyHidden>
      </span>

      <div v-if="renderedEndContent != null" class="astryx-code-diff__end-content">
        <RenderVNode :content="renderedEndContent" />
      </div>
    </div>

    <div :id="bodyId" :hidden="isCollapsed">
      <template v-if="!isCollapsed">
        <div v-if="file.isBinary" class="astryx-code-diff__message">
          {{ messages.binary }}
        </div>
        <div v-else-if="file.hunks.length === 0" class="astryx-code-diff__message">
          {{ messages.noChanges }}
        </div>
        <template v-else>
          <!-- 文件级折叠行始终放在首位，切换时按钮焦点不丢失。 -->
          <div v-if="folds.isLargeFile.value" class="astryx-code-diff__fold" data-diff-fold>
            <CodeDiffFold
              :changed-lines="folds.unfoldedChangedLines.value"
              :is-expanded="!folds.isFileFolded.value"
              :messages="messages"
              @toggle="folds.toggleFile"
            />
          </div>
          <div
            v-if="!folds.isFileFolded.value"
            :ref="scroll.viewport"
            v-bind="scroll.viewportAttrs.value"
            class="astryx-code-diff__viewport"
            :aria-label="scrollLabel"
            :style="[scroll.viewportStyle.value, scrollStyle]"
          >
            <div :ref="scroll.content" class="astryx-code-diff__content">
              <CodeDiffUnifiedTable
                v-if="viewMode === 'unified'"
                :rows="unifiedRows"
                :has-line-numbers="hasLineNumbers ?? true"
                :is-wrapped="isWrapped ?? false"
                :change-indicator="changeIndicator ?? 'classic'"
                :has-change-background="hasChangeBackground ?? true"
                :has-line-number-click="hasLineNumberClick"
                :digits="stats.digits"
                :messages="messages"
                :get-annotation="getAnnotation"
                @line-number-click="relayLineNumberClick"
                @toggle-fold="folds.toggleBlock"
              />
              <CodeDiffSplitView
                v-else
                :rows="splitRows"
                :cells="cells"
                :has-line-numbers="hasLineNumbers ?? true"
                :is-wrapped="isWrapped ?? false"
                :change-indicator="changeIndicator ?? 'classic'"
                :has-change-background="hasChangeBackground ?? true"
                :has-line-number-click="hasLineNumberClick"
                :digits="stats.digits"
                :messages="messages"
                :get-annotation="getAnnotation"
                @line-number-click="relayLineNumberClick"
                @toggle-fold="folds.toggleBlock"
              />
            </div>
          </div>
        </template>
      </template>
    </div>
  </div>
</template>
