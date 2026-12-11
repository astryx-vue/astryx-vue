<script setup lang="ts" generic="T extends string">
import type { Reorderable } from '../reorderable/createReorderable.js'
import type { PanelGroup, PanelRow, TransferListOption } from './types.js'
import { computed } from 'vue'
import Icon from '../Icon/Icon.vue'
import IconButton from '../IconButton/IconButton.vue'
import Item from '../List/Item.vue'
import List from '../List/List.vue'
import ListItem from '../List/ListItem.vue'
import Text from '../Text/Text.vue'
import VisuallyHidden from '../VisuallyHidden/VisuallyHidden.vue'
import DisabledHandleTooltip from './DisabledHandleTooltip.vue'
import { PlusIcon } from './icons.js'

defineOptions({ name: 'AstryxTransferListPanel' })

const props = defineProps<{
  side: 'selected' | 'available'
  headingId: string
  label: string
  showAction: boolean
  actionLabel: string
  isActionDisabled: boolean
  groups: PanelGroup<T>[]
  showGroupHeadings: boolean
  ungroupedLabel: string
  emptyText: string
  /** 已选栏交给 core List 的重排对象。搜索中或不能重排时为 undefined。 */
  reorderable?: Reorderable
  /** 这一栏正在按顺序排：可挪的行有重排手柄。 */
  isOrdering: boolean
  /**
   * 已选栏手柄的位置和是否一直显示。有管顺序的对象就有它，搜索暂停重排时也在：
   * 各行留出手柄的位置，查询变化时什么都不挪。
   */
  handleLayout: { placement: 'start' | 'end', isAlwaysVisible: boolean } | null
  canMove: (value: T) => boolean
  isDisabled: boolean
  /** 外面的选择器有改动在提交：按钮仍可聚焦，但标成 aria-disabled 和 aria-busy。 */
  isBusy: boolean
  findRow: (value: T) => HTMLElement | null
  labels: {
    addOption: (label: string) => string
    removeOption: (label: string) => string
    transferDisabled: (label: string) => string
    reorderDisabled: (label: string) => string
  }
}>()

const emit = defineEmits<{
  action: []
  add: [option: TransferListOption<T>, action: HTMLElement | null]
  remove: [option: TransferListOption<T>, action: HTMLElement | null]
}>()

/** 按下的那个行按钮。 */
function pressedAction(event: unknown): HTMLElement | null {
  const target = event instanceof Event ? event.currentTarget ?? event.target : null
  return target instanceof HTMLElement ? target.closest<HTMLElement>('button') : null
}

/** 分组壳子在、但一行都没有时也要走空状态。 */
const hasRows = computed(() => props.groups.some(group => group.options.length > 0))

/** 在已选栏里，这一行是可挪的（`movable`）还是留在原位（`fixed`）。 */
function reorderState(option: TransferListOption<T>): 'movable' | 'fixed' | undefined {
  if (props.side !== 'selected' || !props.isOrdering)
    return undefined
  return props.canMove(option.value) ? 'movable' : 'fixed'
}

/**
 * 已选栏一行为手柄留的位置（`data-handle-room`，transfer-list.css 按它排）：
 * - `shown-start`：手柄一直显示在行首，没有手柄的行把标签挪到可挪的行的标签那一列。
 * - `clears-start`：手柄挂在行首外面、列表在重排时留着它们的位置，没有手柄的行只在粗指针下让位。
 * - `hang-start` / `hang-end`：搜索暂停重排时列表不留挂着的手柄的位置，由每一行自己留。
 */
function rowRoom(option: TransferListOption<T>): string | undefined {
  const layout = props.handleLayout
  if (props.side !== 'selected' || layout == null)
    return undefined
  if (layout.placement === 'start') {
    if (props.isOrdering && props.canMove(option.value))
      return undefined
    if (layout.isAlwaysVisible)
      return 'shown-start'
    return props.isOrdering ? 'clears-start' : 'hang-start'
  }
  return !props.isOrdering && !layout.isAlwaysVisible ? 'hang-end' : undefined
}

/** 表头和标签那一列对齐：手柄一直显示在行首时让过它，挂着的手柄时让出挂着的位置。 */
const headerRoom = computed(() => {
  const layout = props.handleLayout
  if (props.side !== 'selected' || layout == null)
    return undefined
  if (layout.isAlwaysVisible)
    return layout.placement === 'start' ? 'shown-start' : undefined
  return layout.placement === 'start' ? 'hang-start' : 'hang-end'
})

/**
 * 留在原位、手柄在行尾的行，删除按钮让出手柄的位置，和可挪的行对齐成一列：一直显示的手柄挨着删除按钮；
 * 挂着的手柄在行尾插槽之后，只在粗指针下占位置。搜索暂停重排时没有行有手柄，删除按钮都在行尾。
 */
function removeRoom(option: TransferListOption<T>): string | undefined {
  const layout = props.handleLayout
  if (layout == null || layout.placement !== 'end' || reorderState(option) !== 'fixed')
    return undefined
  return layout.isAlwaysVisible ? 'shown-end' : 'end'
}

/** 已选栏的行是 core 的 ListItem（值当 itemKey，带重排手柄），可选栏的行是普通 Item。 */
function rowProps(row: PanelRow<T>): Record<string, unknown> {
  const state = row.option.isTransferDisabled ? 'disabled' : 'enabled'
  if (props.side === 'available')
    return { 'as': 'li', 'data-state': state }
  return {
    'itemKey': row.option.value,
    'label': row.option.label,
    // 禁用的列表里每一行都是禁用的 ListItem：手柄留在 Tab 顺序里但不接受拖动，正在进行的重排会收尾。
    'isDisabled': props.isDisabled,
    'data-transfer-list-row': row.option.value,
    'data-transfer-list-index': String(row.index),
    'data-state': state,
    'data-reorder': reorderState(row.option),
    'data-handle-room': rowRoom(row.option),
  }
}
</script>

<template>
  <div
    class="astryx-transfer-list-panel" :data-side="side" role="group"
    :aria-labelledby="headingId" tabindex="-1"
  >
    <div class="astryx-transfer-list-panel__header" :data-handle-room="headerRoom">
      <Text :id="headingId" type="label" color="secondary">
        {{ label }}
      </Text>
      <button
        v-if="showAction" type="button" class="astryx-transfer-list-header-action"
        data-transfer-list-header-action="true" :aria-disabled="isActionDisabled || isBusy ? 'true' : undefined"
        :aria-busy="isBusy && !isActionDisabled ? 'true' : undefined"
        @click="!isActionDisabled && !isBusy && emit('action')"
      >
        {{ actionLabel }}
      </button>
    </div>

    <div class="astryx-transfer-list-panel__body" :data-transfer-list-panel-body="side">
      <List v-if="hasRows" density="compact" :reorderable="side === 'selected' ? reorderable : undefined">
        <template #header>
          <VisuallyHidden>{{ label }}</VisuallyHidden>
        </template>
        <template v-for="group in groups" :key="group.group || 'ungrouped'">
          <li
            v-if="showGroupHeadings && (group.group !== '' || groups.length > 1)"
            role="presentation" class="astryx-transfer-list-panel__group-heading"
          >
            <Text type="body" weight="bold" color="primary">
              {{ group.group || ungroupedLabel }}
            </Text>
          </li>
          <component
            :is="side === 'selected' ? ListItem : Item"
            v-for="row in group.options" :key="row.option.value" density="compact"
            class="astryx-transfer-list-item" :data-side="side" v-bind="rowProps(row)"
          >
            <template #label>
              <slot name="option" :option="row.option">
                {{ row.option.label }}
              </slot>
            </template>

            <template #endContent>
              <IconButton
                v-if="side === 'available'" class="astryx-transfer-list-row-action"
                :label="labels.addOption(row.option.label)" size="sm" variant="ghost"
                :is-disabled="row.option.isTransferDisabled === true"
                :tooltip="row.option.isTransferDisabled === true ? (row.option.disabledMessage ?? labels.transferDisabled(row.option.label)) : undefined"
                :aria-disabled="isBusy ? 'true' : undefined"
                :aria-busy="isBusy && row.option.isTransferDisabled !== true ? 'true' : undefined"
                data-transfer-list-action="available"
                @click="emit('add', row.option, pressedAction($event))"
              >
                <Icon :icon="PlusIcon" size="sm" />
              </IconButton>
              <template v-else>
                <!-- 留在原位的行没有手柄：删除按钮让出手柄的位置，和可挪的行对齐成一列。 -->
                <IconButton
                  class="astryx-transfer-list-row-action"
                  :data-handle-room="removeRoom(row.option)"
                  :label="labels.removeOption(row.option.label)" size="sm" variant="ghost"
                  :is-disabled="row.option.isTransferDisabled === true"
                  :tooltip="row.option.isTransferDisabled === true ? (row.option.disabledMessage ?? labels.transferDisabled(row.option.label)) : undefined"
                  :aria-disabled="isBusy ? 'true' : undefined"
                  :aria-busy="isBusy && row.option.isTransferDisabled !== true ? 'true' : undefined"
                  data-transfer-list-action="selected"
                  @click="emit('remove', row.option, pressedAction($event))"
                >
                  <Icon icon="close" size="sm" />
                </IconButton>
                <DisabledHandleTooltip
                  v-if="isDisabled && reorderState(row.option) === 'movable'"
                  :find-row="() => findRow(row.option.value)"
                  :is-at-start="handleLayout?.placement === 'start'"
                  :content="labels.reorderDisabled(row.option.label)"
                />
              </template>
            </template>
          </component>
        </template>
      </List>
      <div v-else class="astryx-transfer-list-panel__empty" :data-transfer-list-empty="side">
        <Text type="supporting" color="secondary">
          <slot name="empty">
            {{ emptyText }}
          </slot>
        </Text>
      </div>
    </div>
  </div>
</template>
