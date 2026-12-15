<script setup lang="ts">
import type { Component } from 'vue'
import type { ListInputColumn, ListInputRenderContext, ListInputStatus } from './types.js'
import { computed } from 'vue'
import { useContainerReveal } from '../composables/useContainerReveal.js'
import FieldStatus from '../Field/FieldStatus.vue'
import Icon from '../Icon/Icon.vue'
import IconButton from '../IconButton/IconButton.vue'
import { itemKeyAttrs } from '../List/listRowMarks.js'
import ListInputCell from './ListInputCell.js'

defineOptions({ name: 'AstryxListInputRow' })

const props = defineProps<{
  item: Record<string, unknown>
  index: number
  total: number
  columns: ListInputColumn<unknown>[]
  gridTemplate: string
  itemKey: string
  isDisabled: boolean
  isLoading: boolean
  /** 这一条的重排手柄：重排会话的 `Handle`、记录的 key 和手柄的名字。不能动的记录为 null。 */
  reorder: { handle: Component, itemKey: string | number, label: string } | null
  /** 列表的手柄在行首还是行尾、是否一直显示；没有重排时为 null。不能动的记录也按它让出手柄的位置。 */
  handleLayout: { placement: 'start' | 'end', isAlwaysVisible: boolean } | null
  /** 这一条记录某一格的校验状态，由外面按列 key 取。 */
  fieldStatus?: (columnKey: string) => ListInputStatus | undefined
  itemStatus?: ListInputStatus
  itemStatusId?: string
  labels: {
    remove: (position: number) => string
    removeUnavailable: () => string
    fieldLabel: (header: string, position: number, total: number) => string
  }
  handlers: {
    updateItem: (item: never, index: number, nextItem: never, columnKey?: string) => void
    remove: (item: never) => void
  }
}>()

// 删除按钮和手柄随记录的悬停或键盘焦点露出，触屏上一直可见。
const { containerProps, contentProps } = useContainerReveal()

const isHandleAtStart = computed(() => props.handleLayout?.placement === 'start')
// 一直显示的手柄在行尾时和删除按钮共用一格，那一格也就一直显示。
const controlCellProps = computed(() =>
  props.handleLayout?.placement === 'end' && props.handleLayout.isAlwaysVisible ? {} : contentProps({ isLayoutPreserved: true }),
)

/** 每条记录的单元格上下文。行堆叠时列名要带上这是第几条。 */
function cellContext(column: ListInputColumn<unknown>, columnIndex: number): ListInputRenderContext<unknown> {
  const label = props.index === 0
    ? column.header
    : props.labels.fieldLabel(column.header, props.index + 1, props.total)
  return {
    item: props.item,
    index: props.index,
    label,
    isLabelHidden: true,
    status: props.fieldStatus?.(column.key),
    statusVariant: 'tooltip',
    isDisabled: props.isDisabled || props.isLoading,
    isLoading: props.isLoading,
    updateItem: (nextItem, columnKey) => props.handlers.updateItem(props.item as never, props.index, nextItem as never, columnKey ?? props.columns[columnIndex]?.key),
  }
}
</script>

<template>
  <!-- 行带着 List 的行键标记，列表的 `animatedLayout` 靠它在两次渲染之间认出同一条记录。 -->
  <li
    v-bind="itemKeyAttrs(itemKey)"
    :aria-describedby="itemStatusId" :aria-invalid="itemStatus?.type === 'error' || undefined"
    :aria-posinset="index + 1" :aria-setsize="total" class="astryx-list-input__item"
  >
    <div :data-list-input-row="itemKey" class="astryx-list-input__row" v-bind="containerProps()">
      <div class="astryx-list-input__fields" :style="{ gridTemplateColumns: gridTemplate }">
        <div
          v-for="(column, columnIndex) in columns" :key="column.key" class="astryx-list-input__cell"
          :data-list-input-cell="String(columnIndex)" :data-past-handle="isHandleAtStart && columnIndex > 0 ? '' : undefined"
        >
          <span
            class="astryx-list-input__column-label" aria-hidden="true"
            :data-after-handle="isHandleAtStart && columnIndex === 0 ? '' : undefined"
            :data-list-input-column-label="index === 0 ? 'primary' : 'responsive'"
            :data-list-input-repeated="index === 0 ? undefined : ''"
          >{{ column.header }}</span>
          <!-- 手柄在行首时坐在第一格的控件前面；没有手柄的记录用 ::before 占住它的位置，第一个字段都在一列。 -->
          <div
            class="astryx-list-input__cell-content"
            :data-handle-cell="isHandleAtStart && columnIndex === 0 ? (reorder ? 'handle' : 'empty') : undefined"
          >
            <component
              :is="reorder.handle" v-if="reorder && isHandleAtStart && columnIndex === 0"
              :label="reorder.label" :item-key="reorder.itemKey" :is-disabled="isDisabled || isLoading"
              placement="start" :is-always-visible="handleLayout?.isAlwaysVisible ?? false"
            />
            <ListInputCell :render="column.renderInput" :context="cellContext(column, columnIndex)" />
          </div>
        </div>
      </div>

      <!-- 只改透明度：删除按钮和行尾的手柄出现时不挤动字段。 -->
      <div class="astryx-list-input__control-cell" v-bind="controlCellProps">
        <IconButton
          :label="labels.remove(index + 1)"
          :tooltip="isDisabled || isLoading ? labels.removeUnavailable() : labels.remove(index + 1)"
          size="md" variant="ghost" :is-disabled="isDisabled || isLoading"
          data-list-input-remove=""
          @click="handlers.remove(item as never)"
        >
          <Icon icon="close" size="sm" />
        </IconButton>
        <component
          :is="reorder.handle" v-if="reorder && !isHandleAtStart"
          :label="reorder.label" :item-key="reorder.itemKey" :is-disabled="isDisabled || isLoading"
        />
      </div>

      <FieldStatus
        v-if="itemStatus?.message" :id="itemStatusId" :type="itemStatus.type"
        :message="itemStatus.message" variant="detached" data-list-input-item-status=""
        class="astryx-list-input__item-status" :data-after-handle="isHandleAtStart ? '' : undefined"
      />
    </div>
  </li>
</template>
