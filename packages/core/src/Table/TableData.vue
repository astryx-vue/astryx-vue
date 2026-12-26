<script setup lang="ts">
import type { VNodeChild, VNodeRef } from 'vue'
import type { TableAccessibilityModule, TableColumn, TablePlugin, TableRowContext, TableRowMenuItem, TableRowPatch } from './types.js'
import { computed, onBeforeUnmount, ref, useAttrs, useId } from 'vue'
import CheckboxInput from '../CheckboxInput/CheckboxInput.vue'
import { useComponentMessages } from '../locale/context.js'
import { tableMessages } from '../locale/messages/table.js'
import CutTextTooltip from '../Text/CutTextTooltip.vue'
import VisuallyHidden from '../VisuallyHidden/VisuallyHidden.vue'
import { resolveTableMinWidth, splitStyleMinWidth } from './columnUtils.js'
import { resolveExternalWindow, TableExternalFrame, TableExternalViewport } from './externalWindow.js'
import { columnHeaderCutDirection, columnHeaderText } from './headerText.js'
import { resolveRowModel } from './plugins/virtualization/admission.js'
import { useTableWindowing } from './plugins/virtualization/useTableWindowing.js'
import { mergeRowPatches } from './rowPatch.js'
import { createSortHeaderPress } from './sortHeaderPress.js'
import { CellContent, HeaderAddon, HeaderContent, PluginFooter, RenderFn } from './TableDataRenderers.js'
import TableFilterControl from './TableFilterControl.vue'
import TableGroupHeader from './TableGroupHeader.vue'
import TableRowMenu from './TableRowMenu.vue'
import TableScroll from './TableScroll.vue'
import TableSortHeader from './TableSortHeader.vue'
import { useColumnResizeAria } from './useColumnResizeAria.js'
import { useHeaderCutText } from './useHeaderCutText.js'
import { useTableColumnResizeSession } from './useTableColumnResizeSession.js'
import { useTableDataModel } from './useTableDataModel.js'

defineOptions({ inheritAttrs: false })

const props = defineProps<{
  rows: readonly Record<string, unknown>[]
  columns: readonly TableColumn[]
  plugins: TablePlugin[]
  accessibilityModule?: TableAccessibilityModule | null
  idKey: string | ((row: Record<string, unknown>) => string)
  label: string
  density: string
  dividers: string
  isStriped: boolean
  hasHover: boolean
  textOverflow?: string
  verticalAlign: string
  rowIndexStart?: number
  rowCount?: number
}>()

defineSlots<{ empty?: () => VNodeChild }>()

const headerCutText = useHeaderCutText()
const sortPress = createSortHeaderPress()

const attrs = useAttrs()
const messages = useComponentMessages({ table: tableMessages })
const headerIdPrefix = useId()
/** 可排序列标签的 id 前缀，后面接列的序号：排序按钮和表头格都由标签命名。 */
const sortIdBase = useId()
const scrollRoot = ref<HTMLElement | null>(null)
const tableEl = ref<HTMLTableElement | null>(null)
const bodyEl = ref<HTMLTableSectionElement | null>(null)
const menu = ref<{ x: number, y: number, items: readonly TableRowMenuItem[] } | null>(null)
const scrollStyle = computed(() => splitStyleMinWidth(attrs.style).style)

const modulePlugin = props.accessibilityModule?.plugin() ?? null
const allPlugins = computed(() => modulePlugin ? [...props.plugins, modulePlugin] : props.plugins)

const {
  layoutColumns,
  selection,
  widths,
  resizeContributions,
  sortFor,
  filterAt,
  mergeCell,
  headerStyle,
  widthOverride,
  bodyStyle,
  selectCellPatch,
} = useTableDataModel({ columns: () => props.columns, plugins: () => allPlugins.value })

const windowing = useTableWindowing({
  rows: () => props.rows,
  plugins: () => allPlugins.value,
  idKey: () => props.idKey,
  textOverflow: () => props.textOverflow,
  rowIndexStart: () => props.rowIndexStart,
  rowCount: () => props.rowCount,
  layoutColumns: () => layoutColumns.value,
  hasSelection: () => selection.value != null,
  widthOverride,
  consumerMinWidth: () => splitStyleMinWidth(attrs.style).minWidth,
  viewport: () => scrollRoot.value,
  table: () => tableEl.value,
  body: () => bodyEl.value,
})
const {
  textOverflow: resolvedTextOverflow,
  hasBlockViewport,
  rowSlots,
  columnSlots,
  cellCount,
  widthStyle,
  tableAttrs,
  headerRowIndex,
  rowAriaIndex,
  colAriaIndex: windowColAriaIndex,
  onRowFocusin,
  onRowFocusout,
} = windowing
const isRowWindowed = windowing.rows.isWindowed
const minRowHeight = windowing.rows.minRowHeight
const columnWindow = windowing.columns

const { startResize, onResizeKeydown, resizeLabel } = useTableColumnResizeSession({
  plugins: () => allPlugins.value,
  contributions: () => resizeContributions.value,
  resizeColumnLabel: header => messages.value.table.resizeColumn(header),
})
const resizeAria = useColumnResizeAria(width => messages.value.table.columnWidthValue(width))
/** 插件给的外部窗口：表格只渲染给它的那一段，视口只裁剪不滚动。 */
const externalWindow = computed(() => resolveExternalWindow(allPlugins.value))
const viewportProps = computed(() => externalWindow.value == null
  ? { label: props.label, hasBlockViewport: hasBlockViewport.value }
  : { external: externalWindow.value })
const tableStyle = computed(() => ({
  minWidth: resolveTableMinWidth(splitStyleMinWidth(attrs.style).minWidth, widths.value.tableMinWidth),
  ...externalWindow.value?.table?.style,
}))
// 外部窗口的视口另有名字，表格自己带上 label；无障碍模块激活时合入其 tableAttrs 与多选属性。
const mergedTableAttrs = computed(() => {
  const merged: Record<string, unknown> = { ...tableAttrs.value }
  for (const key of ['aria-label', 'aria-labelledby', 'aria-describedby'] as const) {
    if (attrs[key] != null)
      merged[key] = attrs[key]
  }
  for (const plugin of allPlugins.value) {
    const extra = plugin.tableAttrs?.()
    if (extra != null)
      Object.assign(merged, extra)
  }
  if (props.accessibilityModule != null && allPlugins.value.some(plugin => plugin.accessibility?.multiselectable === true))
    merged['aria-multiselectable'] = 'true'
  if (externalWindow.value != null)
    Object.assign(merged, { 'aria-label': props.label, ...externalWindow.value.table?.attrs })
  return merged
})
function colAriaIndex(position: number): number | undefined {
  const external = externalWindow.value
  return external == null ? windowColAriaIndex(position) : external.ariaColIndex(position)
}
const columnCount = computed(() => layoutColumns.value.length)
const trackRows = computed(() => props.rowCount != null || props.rowIndexStart != null)

function bindScroll(element: HTMLElement | null): void {
  for (const plugin of allPlugins.value)
    plugin.bindScrollRoot?.(element)
}

function onViewport(element: HTMLElement | null): void {
  if (scrollRoot.value === element)
    return
  if (scrollRoot.value != null)
    bindScroll(null)
  scrollRoot.value = element
  if (element != null)
    bindScroll(element)
}

onBeforeUnmount(() => {
  bindScroll(null)
})

/**
 * 有拖动把手的列头不从内容取名字：把手是可聚焦的分隔条，会把它的宽度值拼进列头名里。
 * 这时列头用 `aria-labelledby` 指向标题那一块，名字只剩标题。
 */
function headerContentId(index: number): string {
  return `${headerIdPrefix}-header-${index}`
}

function sortLabelId(index: number): string {
  return `${sortIdBase}-label-${index}`
}

/**
 * 可排序列由标签命名，不带上排序按钮和筛选按钮；有拖动把手的列由标题那一块命名。
 * 插件补丁已经给表头格起了名字（`aria-label` 或 `aria-labelledby`）时，以使用方的为准。
 */
function headerLabelledBy(column: TableColumn, index: number): string | undefined {
  const attrs = mergeCell(column, null, 'header').attrs ?? {}
  if (attrs['aria-labelledby'] != null || attrs['aria-label'] != null)
    return attrs['aria-labelledby']
  if (sortFor(column) != null)
    return sortLabelId(index)
  return resizeContributions.value.get(column.key)?.hasHandle ? headerContentId(index) : undefined
}

function onHeaderClick(event: MouseEvent, column: TableColumn): void {
  const sort = sortFor(column)
  if (sort != null)
    sortPress.onClick(event, sort)
}

function rowKey(row: Record<string, unknown>, index: number) {
  if (typeof props.idKey === 'function')
    return props.idKey(row)
  const id = row[props.idKey]
  return id == null ? String(index) : String(id)
}

/** Vue 的 ref 回调拿到的是更宽的 `Element`，收窄成 `<tr>` 再交给插件。 */
function rowRefBinding(patch: TableRowPatch): VNodeRef | undefined {
  const callback = patch.ref
  if (callback == null)
    return undefined
  return (element) => {
    callback(element as HTMLTableRowElement | null)
  }
}

const rowKind = computed<TableRowContext['kind']>(() => resolveRowModel(allPlugins.value) === 'flat' ? 'product' : 'unknown')

/** 要渲染的行：窗口化时只有挂载的行，中间夹着占位行。 */
const entries = computed(() => {
  let ordinal = 0
  const start = props.rowIndexStart ?? 1
  return rowSlots.value.map((slot) => {
    if (slot.kind === 'gap')
      return slot
    const index = slot.index
    const row = props.rows[index]!
    const key = rowKey(row, index)
    const patch = mergeRowPatches(allPlugins.value, row, index, columnCount.value, { key, kind: rowKind.value })
    let rowIndex = rowAriaIndex(index)
    if (trackRows.value && !patch.skipRowIndex) {
      rowIndex = start + ordinal
      ordinal += 1
    }
    return { kind: 'row' as const, key, row, index, patch, ref: rowRefBinding(patch), rowIndex }
  })
})

const rowStyle = computed(() => (isRowWindowed.value ? { height: `${minRowHeight.value}px` } : undefined))
function rowStyleFor(index: number) {
  return externalWindow.value?.rowStyle?.(index) ?? rowStyle.value
}

function gapStyle(size: number, axis: 'block' | 'inline') {
  const value = `${size}px`
  return axis === 'block' ? { height: value } : { width: value, minWidth: value, maxWidth: value }
}

function openMenu(event: MouseEvent, items: readonly TableRowMenuItem[] | undefined): void {
  if (items == null || items.length === 0)
    return
  event.preventDefault()
  menu.value = { x: event.clientX, y: event.clientY, items }
}

function isSelected(row: Record<string, unknown>): boolean {
  return selection.value?.isSelected(row) === true
}

/** 有插件正在加载下一批时，空表格不显示默认的空状态。 */
const isLoadingRows = computed(() => allPlugins.value.some(plugin => plugin.loadingState?.().isLoading === true))

function isEnabled(row: Record<string, unknown>): boolean {
  return selection.value?.isEnabled?.(row) ?? true
}
</script>

<template>
  <TableExternalFrame :external="externalWindow">
    <component :is="externalWindow ? TableExternalViewport : TableScroll" :class="attrs.class" :style="scrollStyle" v-bind="viewportProps" @viewport="onViewport">
      <PluginFooter v-for="(plugin, index) in allPlugins.filter(item => item.above)" :key="`above-${index}`" :plugin="plugin" place="above" />
      <table
        ref="tableEl"
        class="astryx-table"
        data-layout="fixed"
        :data-density="density"
        :data-dividers="dividers"
        :data-striped="isStriped || undefined"
        :data-hover="hasHover || undefined"
        :data-overflow="resolvedTextOverflow"
        :data-valign="verticalAlign"
        :data-row-highlight="selection?.hasRowHighlight === false ? 'off' : undefined"
        v-bind="mergedTableAttrs"
        :style="tableStyle"
        @focusin="columnWindow.onFocusin"
        @focusout="columnWindow.onFocusout"
      >
        <thead
          class="astryx-table-header"
          @focusin="headerCutText.onFocusin"
          @focusout="headerCutText.onFocusout"
          @pointerdown="headerCutText.onPointerdown"
          @keydown="headerCutText.onKeydown"
        >
          <tr class="astryx-table-row" data-header-row :aria-rowindex="headerRowIndex" v-bind="externalWindow?.headerRow?.attrs" :style="externalWindow?.headerRow?.style">
            <template v-for="slot in columnSlots" :key="slot.key">
              <!-- eslint-disable-next-line vue-a11y/no-aria-hidden-on-focusable -- 占位格不可聚焦，只替没挂载的行列占位置；规则把所有 td 都当成可交互的格子。 -->
              <td v-if="slot.kind === 'gap'" aria-hidden="true" data-window-gap :style="gapStyle(slot.width, 'inline')" />
              <th
                v-else-if="slot.kind === 'select' && selection"
                class="astryx-table__select astryx-table-header-cell"
                :data-density="density"
                :class="selectCellPatch('header', null).class"
                scope="col"
                v-bind="selectCellPatch('header', null).attrs"
                :aria-colindex="colAriaIndex(slot.position)"
                :style="selectCellPatch('header', null).style"
              >
                <CheckboxInput
                  :model-value="selection.isIndeterminate() ? 'indeterminate' : selection.isAllSelected()"
                  :label="messages.table.selectAllRows"
                  is-label-hidden
                  size="sm"
                  @update:model-value="value => selection?.selectAll(value === true)"
                />
              </th>
              <th
                v-else-if="slot.kind === 'column'"
                class="astryx-table-header-cell"
                scope="col"
                :data-density="density"
                :data-column="slot.column.key"
                :data-align="slot.column.align"
                :class="mergeCell(slot.column, null, 'header').class"
                v-bind="mergeCell(slot.column, null, 'header').attrs"
                :aria-colindex="colAriaIndex(slot.position)"
                :style="[headerStyle(slot.column), widthStyle(slot.position)]"
                :aria-sort="sortFor(slot.column)?.direction ?? undefined"
                :aria-labelledby="headerLabelledBy(slot.column, slot.position)"
                @pointerdown.capture="sortPress.onPointerdownCapture"
                @click="onHeaderClick($event, slot.column)"
              >
                <div :id="headerContentId(slot.position)" class="astryx-table__header">
                  <div class="astryx-table__header-line">
                    <HeaderAddon :column="slot.column" :plugins="allPlugins" />
                    <TableSortHeader
                      v-if="sortFor(slot.column)"
                      :column="slot.column"
                      :sort="sortFor(slot.column)!"
                      :label-id="sortLabelId(slot.position)"
                      :text-overflow="resolvedTextOverflow"
                    />
                    <VisuallyHidden v-else-if="slot.column.headerHidden">
                      {{ columnHeaderText(slot.column) }}
                    </VisuallyHidden>
                    <span v-else class="astryx-table__header-label" :dir="columnHeaderCutDirection(slot.column, resolvedTextOverflow)"><HeaderContent :column="slot.column" /></span>
                    <TableFilterControl
                      v-if="filterAt(slot.column, 'line')"
                      :filter="filterAt(slot.column, 'line')!"
                    />
                  </div>
                  <TableFilterControl
                    v-if="filterAt(slot.column, 'below')"
                    :filter="filterAt(slot.column, 'below')!"
                  />
                </div>
                <!-- eslint-disable-next-line vue-a11y/no-static-element-interactions -- role="separator" 是 WAI-ARIA 的分隔条：自己可聚焦，方向键也归它处理。 -->
                <span
                  v-if="resizeContributions.get(slot.column.key)?.hasHandle"
                  :ref="element => resizeAria.observeHandle(slot.column.key, element)"
                  class="astryx-table__resize"
                  data-resize-handle
                  role="separator"
                  aria-orientation="vertical"
                  :aria-label="resizeLabel(slot.column)"
                  :aria-valuenow="resizeAria.ariaValue(slot.column.key, resizeContributions.get(slot.column.key)).now"
                  :aria-valuemin="resizeAria.ariaValue(slot.column.key, resizeContributions.get(slot.column.key)).min"
                  :aria-valuemax="resizeAria.ariaValue(slot.column.key, resizeContributions.get(slot.column.key)).max"
                  :aria-valuetext="resizeAria.ariaValue(slot.column.key, resizeContributions.get(slot.column.key)).text"
                  tabindex="0"
                  @pointerdown="startResize($event, slot.column)"
                  @keydown="onResizeKeydown($event, slot.column)"
                />
              </th>
            </template>
          </tr>
          <CutTextTooltip
            v-if="headerCutText.cutText.value != null"
            :anchor="headerCutText.cell.value"
            :text="headerCutText.cutText.value"
          />
        </thead>
        <tbody ref="bodyEl" class="astryx-table-body">
          <tr v-if="rows.length === 0 && !isLoadingRows">
            <td class="astryx-table__empty" :colspan="cellCount">
              <slot name="empty">
                {{ messages.table.noData }}
              </slot>
            </td>
          </tr>
          <template v-for="entry in entries" :key="entry.key">
            <!-- eslint-disable-next-line vue-a11y/no-aria-hidden-on-focusable -- 占位格不可聚焦，只替没挂载的行列占位置；规则把所有 td 都当成可交互的格子。 -->
            <tr v-if="entry.kind === 'gap'" aria-hidden="true" data-window-gap>
              <td data-window-gap :colspan="cellCount" :style="gapStyle(entry.height, 'block')" />
            </tr>
            <tr
              v-else
              :ref="entry.ref"
              :aria-selected="!entry.patch.group && isSelected(entry.row) ? 'true' : (accessibilityModule != null && !entry.patch.group && selection?.isSelectable?.(entry.row) !== false && selection != null ? 'false' : undefined)"
              :aria-rowindex="entry.rowIndex"
              class="astryx-table-row"
              :class="entry.patch.class"
              :data-parity="entry.index % 2 === 0 ? 'odd' : 'even'"
              :data-striped="isStriped ? 'striped' : undefined"
              :data-selected="!entry.patch.group && isSelected(entry.row) ? 'selected' : undefined"
              :data-window-row="isRowWindowed || undefined"
              :style="rowStyleFor(entry.index)"
              v-bind="entry.patch.attrs"
              @blur="entry.patch.listeners?.onBlur?.($event)"
              @click="entry.patch.onClick?.($event)"
              @contextmenu="openMenu($event, entry.patch.menu)"
              @focus="entry.patch.listeners?.onFocus?.($event)"
              @focusin="onRowFocusin(entry.index)"
              @focusout="onRowFocusout"
              @keydown="entry.patch.listeners?.onKeydown?.($event)"
              @mouseenter="entry.patch.listeners?.onMouseenter?.($event)"
              @mouseleave="entry.patch.listeners?.onMouseleave?.($event)"
            >
              <template v-if="entry.patch.group">
                <td class="astryx-table__group" :colspan="cellCount">
                  <TableGroupHeader
                    :group-key="entry.patch.group.groupKey"
                    :count="entry.patch.group.count"
                    :collapsed="entry.patch.group.collapsed"
                    :custom="entry.patch.group.render != null"
                    @toggle="entry.patch.group.onToggle()"
                  >
                    <RenderFn v-if="entry.patch.group.render" :render="entry.patch.group.render" />
                  </TableGroupHeader>
                </td>
              </template>
              <template v-for="slot in (entry.patch.group ? [] : columnSlots)" :key="slot.key">
                <!-- eslint-disable-next-line vue-a11y/no-aria-hidden-on-focusable -- 占位格不可聚焦，只替没挂载的行列占位置；规则把所有 td 都当成可交互的格子。 -->
                <td v-if="slot.kind === 'gap'" aria-hidden="true" data-window-gap :style="gapStyle(slot.width, 'inline')" />
                <td
                  v-else-if="slot.kind === 'select' && selection && !entry.patch.suppressSelection"
                  class="astryx-table__select astryx-table-cell"
                  :data-density="density"
                  :class="selectCellPatch('body', entry.row).class"
                  v-bind="selectCellPatch('body', entry.row).attrs"
                  :aria-colindex="colAriaIndex(slot.position)"
                  :style="selectCellPatch('body', entry.row).style"
                >
                  <CheckboxInput
                    v-if="selection.isSelectable?.(entry.row) !== false"
                    :model-value="selection.isSelected(entry.row)"
                    :label="selection.rowLabel?.(entry.row) ? messages.table.selectRowNamed(selection.rowLabel(entry.row)) : messages.table.selectRow"
                    is-label-hidden
                    size="sm"
                    :is-disabled="!isEnabled(entry.row)"
                    @update:model-value="value => selection?.selectRow(entry.row, value === true)"
                  />
                </td>
                <td
                  v-else-if="slot.kind === 'column'"
                  class="astryx-table-cell"
                  :data-density="density"
                  :data-column="slot.column.key"
                  :data-align="slot.column.align"
                  :class="mergeCell(slot.column, entry.row, 'body').class"
                  v-bind="mergeCell(slot.column, entry.row, 'body').attrs"
                  :aria-colindex="colAriaIndex(slot.position)"
                  :style="bodyStyle(slot.column, entry.row)"
                >
                  <CellContent :column="slot.column" :row="entry.row" :index="entry.index" />
                </td>
              </template>
            </tr>
            <tr
              v-if="entry.kind === 'row' && entry.patch.panel"
              data-expansion-panel
              class="astryx-table__panel-row"
              :data-variant="entry.patch.panel.variant"
            >
              <td class="astryx-table__panel" :colspan="cellCount">
                <RenderFn :render="entry.patch.panel.render" />
              </td>
            </tr>
          </template>
        </tbody>
      </table>
      <PluginFooter v-for="(plugin, index) in allPlugins.filter(item => item.below)" :key="`below-${index}`" :plugin="plugin" place="below" />
      <TableRowMenu
        v-if="menu"
        :x="menu.x"
        :y="menu.y"
        :items="menu.items"
        @close="menu = null"
      />
    </component>
  </TableExternalFrame>
</template>
