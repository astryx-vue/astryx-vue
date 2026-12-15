<script setup lang="ts" generic="T">
import type { StyleValue } from 'vue'
import type { ListInputEmits, ListInputProps } from './types.js'
import type { PendingFocus } from './useListInputPendingChanges.js'
import { computed, onUpdated, useAttrs, useId, useTemplateRef, watch } from 'vue'
import Button from '../Button/Button.vue'
import { useAnnounce } from '../composables/useAnnounce.js'
import { devWarn } from '../composables/useDevWarning.js'
import EmptyState from '../EmptyState/EmptyState.vue'
import Field from '../Field/Field.vue'
import { useFieldPartStyling } from '../Field/fieldParts.js'
import { useListLayoutUpdates } from '../List/listLayoutUpdates.js'
import { keyedRows } from '../List/listRows.js'
import { ListReorderScope, useListReorderScope } from '../List/reorder/ListReorderScope.js'
import { isReorderHandle } from '../List/reorder/reorderMarks.js'
import { useComponentMessages } from '../locale/context.js'
import { listInputMessages } from '../locale/messages/list-input.js'
import { firstDuplicate, resolveGridTemplate } from './columns.js'
import ListInputRow from './ListInputRow.vue'
import { useAddScrollAnchor } from './useAddScrollAnchor.js'
import { useListInputPendingChanges } from './useListInputPendingChanges.js'
import '../../styles/list-input.css'

defineOptions({ name: 'AstryxListInput', inheritAttrs: false })

const props = withDefaults(defineProps<ListInputProps<T>>(), {
  modelValue: () => [],
  itemName: undefined,
  reorderable: undefined,
  animatedLayout: undefined,
  isDisabled: false,
  isLoading: false,
  isLabelHidden: false,
  isOptional: false,
  isRequired: false,
  description: undefined,
  status: undefined,
  getItemStatus: undefined,
  getFieldStatus: undefined,
  maxItems: undefined,
})

const emit = defineEmits<ListInputEmits<T>>()
const messages = useComponentMessages({ listInput: listInputMessages })
const announce = useAnnounce()
/** 调用方没给名词时用目录里翻译好的「item」。 */
const itemName = computed(() => props.itemName ?? messages.value.listInput.defaultItemName)

const uid = useId()
const attrs = useAttrs()
// 和 CheckboxList 一样：`class`、`style` 和 `container*` 落在字段外框上，`control*` 和其余属性落在 role="group" 上，
// 调用方的 aria-labelledby、aria-describedby 接在组自己的后面。
const parts = useFieldPartStyling({
  component: 'ListInput',
  props,
  attrs,
  reservedAttrs: ['id', 'aria-labelledby', 'aria-describedby'],
})
const baseId = `list-input-${uid}`
// 调用方的 id 落在 role="group" 上，派生的 id 仍用生成的前缀。
const groupId = computed(() => (attrs.id as string | undefined) ?? baseId)
const labelId = `${baseId}-label`
const descriptionId = computed(() => (props.description ? `${baseId}-description` : undefined))
const statusId = computed(() => (props.status?.message ? `${baseId}-status` : undefined))
const reorderInstructionsId = `${baseId}-reorder-instructions`
const groupLabelledBy = computed(() => [labelId, attrs['aria-labelledby']].filter(Boolean).join(' '))

const groupRef = useTemplateRef<HTMLDivElement>('groupRef')
const listRef = useTemplateRef<HTMLOListElement>('listRef')
const addButtonRef = useTemplateRef<{ element: HTMLElement | null }>('addButtonRef')
const addActionRef = useTemplateRef<HTMLDivElement>('addActionRef')

const itemKeyOf = (item: T): string => String(props.getItemKey(item))
const mutationsDisabled = computed(() => props.isDisabled || props.isLoading)
const hasReachedMax = computed(() => props.maxItems != null && props.modelValue.length >= props.maxItems)
const gridTemplate = computed(() => resolveGridTemplate(props.columns))

const labels = {
  remove: (position: number) => messages.value.listInput.removeItem(itemName.value, position),
  removeUnavailable: () => messages.value.listInput.removeUnavailable,
  itemName: (position: number) => messages.value.listInput.itemName(itemName.value, position),
  fieldLabel: (header: string, position: number, total: number) => messages.value.listInput.fieldLabelWithPosition(header, itemName.value, position, total),
}

// 记录走 core List 的重排会话：手柄、拖动副本、落点线、边缘滚动、重排模式和播报都和 List 一样。
// 列表禁用或加载中时手柄仍可聚焦，但不再接受拖动和按键。
const reorderScope = useListReorderScope(() => props.reorderable, () => listRef.value, reorderInstructionsId)

// 只有 ListInput 自己要的添加和删除才报告给 `animatedLayout`：请求之后的下一次渲染在 DOM 变化前量、变化后播。
// 编辑字段、使用方从外面换值、重排的提交都立即变化。
let isLayoutChangeRequested = false
useListLayoutUpdates(
  () => listRef.value,
  () => props.animatedLayout,
  () => !isLayoutChangeRequested || reorderScope.value?.session.ownsCommit() === true,
)
onUpdated(() => {
  isLayoutChangeRequested = false
})

/** 有手柄的记录拿到会话的手柄和它的名字；对象的 `isReorderable` 拒绝的记录留在原位、没有手柄。 */
function rowReorder(item: T, index: number) {
  const scope = reorderScope.value
  const key = props.getItemKey(item)
  if (scope == null || !(scope.options.isReorderable?.(key) ?? true))
    return null
  return { handle: scope.session.Handle, itemKey: key, label: labels.itemName(index + 1) }
}

/**
 * 手柄的摆法：对象 `handle` 的位置和显现方式。没有说的话，ListInput 的手柄只在记录悬停或含焦点时显示：
 * 记录的控件用到时才出现。在行尾时手柄和删除按钮一起出现，在删除按钮那一格里。没有重排时为 null。
 */
const handleLayout = computed(() => {
  const scope = reorderScope.value
  if (scope == null)
    return null
  return {
    placement: scope.options.handle?.placement === 'start' ? 'start' as const : 'end' as const,
    isAlwaysVisible: scope.options.handle?.revealBehavior === 'always',
  }
})

// 手柄在行首时，它是第一格里的开关按钮；聚焦字段时跳过它。
const focusableFieldSelector = '[data-list-input-cell] input, [data-list-input-cell] select, [data-list-input-cell] textarea, [data-list-input-cell] button, [data-list-input-cell] [tabindex]:not([tabindex="-1"])'

/** 一条记录的第一个字段控件。它那一格里的重排手柄不算。 */
function firstFieldIn(record: ParentNode | null | undefined): HTMLElement | null {
  for (const control of record?.querySelectorAll<HTMLElement>(focusableFieldSelector) ?? []) {
    if (!isReorderHandle(control))
      return control
  }
  return null
}

/** 键为 `itemKey` 的记录。正在播退场的记录不算。 */
function recordElement(itemKey: string | undefined): HTMLElement | null {
  const list = listRef.value
  return list == null || itemKey == null ? null : keyedRows(list).get(itemKey) ?? null
}

function resolveFocus(focus: PendingFocus, keys: string[]): HTMLElement | null {
  let target: HTMLElement | null = null
  if (focus.target === 'first-field') {
    target = firstFieldIn(recordElement(focus.itemKey))
  }
  else if (focus.target === 'remove') {
    // 计划落脚的那条也可能在同一次值里被删掉，这时交给现在处在被删那条位置上的记录。
    const record = recordElement(focus.itemKey) ?? recordElement(keys[Math.min(focus.removedIndex, keys.length - 1)])
    target = record?.querySelector<HTMLElement>('[data-list-input-remove]') ?? null
  }
  return target ?? addButtonRef.value?.element ?? null
}

function ownerDocument(): Document {
  return groupRef.value?.ownerDocument ?? document
}

const pendingChanges = useListInputPendingChanges({ announce, ownerDocument, resolveFocus })
const { requestChange } = pendingChanges

const addAnchor = useAddScrollAnchor({
  addAction: () => addActionRef.value,
  canAdd: () => !mutationsDisabled.value && !hasReachedMax.value,
  claimFirstField: (itemKey) => {
    const change = pendingChanges.pendingChange(itemKey)
    const field = change?.focus?.target === 'first-field' ? firstFieldIn(recordElement(itemKey)) : null
    if (change != null && field != null)
      change.focus = null
    return field
  },
})

// 值渲染进 DOM 之后：先把鼠标点的「添加」留在指针下（新记录的第一个字段随之不滚动地拿到焦点），再播报、移焦点。
watch(() => props.modelValue.map(itemKeyOf), (keys) => {
  addAnchor.settle(keys)
  pendingChanges.applyChanges(keys)
}, { flush: 'post' })

function handleAdd(event: MouseEvent): void {
  if (mutationsDisabled.value || hasReachedMax.value)
    return
  const item = props.createItem()
  const nextValue = [...props.modelValue, item]
  const itemKey = itemKeyOf(item)
  requestChange(itemKey, {
    type: 'add',
    announcement: keys => messages.value.listInput.announceAdded(itemName.value, keys.indexOf(itemKey) + 1),
    focusedBefore: ownerDocument().activeElement,
    focus: { itemKey, target: 'first-field' },
  })
  addAnchor.prepare(event, nextValue.map(itemKeyOf), itemKey)
  isLayoutChangeRequested = true
  emit('update:modelValue', nextValue)
  emit('change', nextValue, { type: 'add', item, index: props.modelValue.length })
}

function handleUpdate(item: T, index: number, nextItem: T, columnKey?: string): void {
  if (mutationsDisabled.value)
    return
  const nextValue = [...props.modelValue]
  nextValue[index] = nextItem
  emit('update:modelValue', nextValue)
  emit('change', nextValue, { type: 'update', item: nextItem, previousItem: item, index, columnKey })
}

function handleRemove(item: T): void {
  if (mutationsDisabled.value)
    return
  const itemKey = itemKeyOf(item)
  const index = props.modelValue.findIndex(candidate => itemKeyOf(candidate) === itemKey)
  if (index < 0)
    return
  const removedItem = props.modelValue[index] as T
  const nextValue = props.modelValue.filter((_, itemIndex) => itemIndex !== index)
  const nextFocusItem = nextValue[Math.min(index, nextValue.length - 1)]
  const removedName = itemName.value
  requestChange(itemKey, {
    type: 'remove',
    announcement: () => messages.value.listInput.announceRemoved(removedName, index + 1),
    focusedBefore: ownerDocument().activeElement,
    focus: nextFocusItem == null
      ? { target: 'add' }
      : { target: 'remove', itemKey: itemKeyOf(nextFocusItem), removedIndex: index },
  })
  isLayoutChangeRequested = true
  emit('update:modelValue', nextValue)
  emit('change', nextValue, { type: 'remove', item: removedItem, index })
}

const handlers = {
  updateItem: (item: T, index: number, nextItem: T, columnKey?: string) => handleUpdate(item, index, nextItem, columnKey),
  remove: (item: T) => handleRemove(item),
}

const fieldStatusFor = (item: T, index: number) => (columnKey: string) => props.getFieldStatus?.(item, columnKey, index)

const ownDescribedBy = computed(() => [descriptionId.value, statusId.value].filter(Boolean).join(' ') || undefined)
const describedBy = computed(() => [ownDescribedBy.value, attrs['aria-describedby']].filter(Boolean).join(' ') || undefined)

// 重复的记录键和列键会悄悄毁掉焦点和顺序，每出现一个新的重复就在开发构建里说出来。
const duplicateKeys = computed(() => ({
  item: firstDuplicate(props.modelValue.map(itemKeyOf)),
  column: firstDuplicate(props.columns.map(column => column.key)),
}))
const warnedDuplicates = new Set<string>()
watch(duplicateKeys, ({ item, column }) => {
  const found = [
    item == null ? null : `getItemKey returned duplicate key "${item}". Keys must be unique and stable.`,
    column == null ? null : `columns contains duplicate key "${column}". Column keys must be unique.`,
  ]
  for (const message of found) {
    if (message != null && !warnedDuplicates.has(message)) {
      warnedDuplicates.add(message)
      devWarn('ListInput', message)
    }
  }
}, { immediate: true })
</script>

<template>
  <Field
    :label="label" :description="description" :input-id="groupId" :label-id="labelId"
    :description-id="descriptionId" is-group-label :is-label-hidden="isLabelHidden"
    :is-optional="isOptional" :is-required="isRequired" :is-disabled="isDisabled"
    :status="status == null ? undefined : { ...status, messageId: statusId }"
    status-variant="detached"
    :class="[attrs.class, parts.containerClass.value]" :style="[attrs.style as StyleValue, parts.containerStyle.value]"
  >
    <div
      v-bind="parts.forwardedAttrs()"
      :id="groupId" ref="groupRef" role="group" :aria-labelledby="groupLabelledBy" :aria-describedby="describedBy"
      :aria-disabled="isDisabled || undefined" :aria-busy="isLoading || undefined"
      class="astryx-list-input" :class="controlClass" :style="controlStyle"
      :data-reorderable="reorderScope ? 'true' : undefined"
      :data-handle-placement="handleLayout?.placement"
      :data-handle-reveal="handleLayout == null ? undefined : handleLayout.isAlwaysVisible ? 'always' : 'adaptive'"
      :data-state="isLoading ? 'loading' : isDisabled ? 'disabled' : undefined"
    >
      <ListReorderScope :reorder="reorderScope">
        <ol ref="listRef" :aria-labelledby="labelId" :aria-describedby="ownDescribedBy" class="astryx-list-input__list">
          <li v-if="modelValue.length === 0" class="astryx-list-input__empty-item">
            <EmptyState
              :title="messages.listInput.emptyTitle(itemName)"
              :description="messages.listInput.emptyDescription(itemName)" is-compact
            />
          </li>
          <ListInputRow
            v-for="(item, index) in modelValue" :key="itemKeyOf(item)"
            :item="item as unknown as Record<string, unknown>" :index="index" :total="modelValue.length"
            :columns="columns as never" :grid-template="gridTemplate" :item-key="itemKeyOf(item)"
            :is-disabled="isDisabled" :is-loading="isLoading" :reorder="rowReorder(item, index)" :handle-layout="handleLayout"
            :field-status="fieldStatusFor(item, index)" :item-status="getItemStatus?.(item, index)"
            :item-status-id="getItemStatus?.(item, index)?.message ? `${baseId}-item-${index}-status` : undefined"
            :labels="labels" :handlers="handlers as never"
          />
        </ol>
      </ListReorderScope>

      <div ref="addActionRef" class="astryx-list-input__action-row">
        <div data-list-input-add-content="" class="astryx-list-input__action-content">
          <Button
            ref="addButtonRef" :label="messages.listInput.addItem(itemName)" variant="secondary"
            size="md" width="100%" :is-disabled="isDisabled || hasReachedMax" :is-loading="isLoading"
            @pointerdown="addAnchor.onPointerDown" @pointercancel="addAnchor.onPointerCancel" @click="handleAdd"
          />
        </div>
      </div>
    </div>
  </Field>
</template>
