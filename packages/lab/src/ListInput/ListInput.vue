<script setup lang="ts" generic="T">
import type { Reorderable } from '@astryx-vue/core'
import type { ListInputChange, ListInputEmits, ListInputProps } from './types.js'
import {
  Button,
  createReorderable,
  EmptyState,
  Field,
  unstable_isReorderHandle as isReorderHandle,
  listInputMessages,
  unstable_ListReorderScope as ListReorderScope,
  useAnnounce,
  useComponentMessages,
  useDevWarning,
  unstable_useListReorderScope as useListReorderScope,
} from '@astryx-vue/core'
import { computed, ref, useAttrs, useId, useTemplateRef, watch } from 'vue'
import { moveItem, resolveGridTemplate } from './columns.js'
import ListInputRow from './ListInputRow.vue'
import '../../styles/list-input.css'

defineOptions({ name: 'AstryxListInput', inheritAttrs: false })

const props = withDefaults(defineProps<ListInputProps<T>>(), {
  modelValue: () => [],
  itemName: undefined,
  reorderable: undefined,
  isReorderable: false,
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
const baseId = `list-input-${uid}`
// 调用方的 id 落在 role="group" 上，派生的 id 仍用生成的前缀。
const groupId = computed(() => (attrs.id as string | undefined) ?? baseId)
const labelId = `${baseId}-label`
const descriptionId = computed(() => (props.description ? `${baseId}-description` : undefined))
const statusId = computed(() => (props.status?.message ? `${baseId}-status` : undefined))
const reorderInstructionsId = `${baseId}-reorder-instructions`

// 和 core 的 CheckboxList、RadioList 一样：class 和 style 落在字段外框上，其余属性和 ref 落在 role="group" 上，
// 调用方的 aria-labelledby、aria-describedby 接在组自己的后面。
const fieldAttrs = computed(() => ({ class: attrs.class, style: attrs.style }))
const groupAttrs = computed(() => {
  const { class: _class, style: _style, 'id': _id, 'aria-labelledby': _labelledBy, 'aria-describedby': _describedBy, ...rest } = attrs
  return rest
})
const groupLabelledBy = computed(() => [labelId, attrs['aria-labelledby']].filter(Boolean).join(' '))

const groupRef = useTemplateRef<HTMLDivElement>('groupRef')
const listRef = useTemplateRef<HTMLOListElement>('listRef')
const addButtonRef = useTemplateRef<{ element: HTMLElement | null }>('addButtonRef')

const itemKeyOf = (item: T): string => String(props.getItemKey(item))
const mutationsDisabled = computed(() => props.isDisabled || props.isLoading)
const hasReachedMax = computed(() => props.maxItems != null && props.modelValue.length >= props.maxItems)
const gridTemplate = computed(() => resolveGridTemplate(props.columns))

/** 提交之后 props 才会回来，中间的连点读不到最新值，这里留一份同步的顺序。 */
const liveValue = ref<T[]>([...props.modelValue]) as { value: T[] }
watch(() => props.modelValue, (next) => {
  liveValue.value = [...next]
})

const labels = {
  remove: (position: number) => messages.value.listInput.removeItem(itemName.value, position),
  removeUnavailable: () => messages.value.listInput.removeUnavailable,
  itemName: (position: number) => messages.value.listInput.itemName(itemName.value, position),
  fieldLabel: (header: string, position: number, total: number) => messages.value.listInput.fieldLabelWithPosition(header, itemName.value, position, total),
}

function emitValue(nextValue: T[], change: ListInputChange<T>): void {
  liveValue.value = [...nextValue]
  emit('update:modelValue', nextValue)
  emit('change', nextValue, change)
}

function rowElement(itemKey: string): HTMLElement | null {
  return groupRef.value?.querySelector<HTMLElement>(`[data-list-input-row="${itemKey}"]`) ?? null
}

/**
 * `isReorderable` 的兼容写法：一个内置的可重排对象，挪动照旧通过 `v-model` 和 `change`（`type: 'reorder'`）交回去。
 */
const builtInReorderable = createReorderable<string | number>({
  onReorder: ({ key, to }) => {
    const value = liveValue.value
    const fromIndex = value.findIndex(item => itemKeyOf(item) === String(key))
    if (fromIndex < 0 || fromIndex === to || to < 0 || to >= value.length)
      return
    emitValue(moveItem(value, fromIndex, to), { type: 'reorder', item: value[fromIndex] as T, fromIndex, toIndex: to })
  },
})

const reorderable = computed<Reorderable | undefined>(() =>
  props.reorderable ?? (props.isReorderable ? builtInReorderable as Reorderable : undefined),
)

useDevWarning(
  'ListInput',
  '`isReorderable` is deprecated. Pass `reorderable` (made by `createReorderable` or `useReorderable`) instead.',
  () => props.isReorderable,
)

// 记录走 core List 的重排会话：手柄、拖动副本、落点线、边缘滚动、重排模式和播报都和 List 一样。
// 列表禁用或加载中时手柄仍可聚焦，但不再接受拖动和按键。
const reorderScope = useListReorderScope(() => reorderable.value, () => listRef.value, reorderInstructionsId)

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

/** 改完数据之后要落在哪个元素上：新加的那条的格子、下一条的删除按钮，或者 Add。 */
type PendingFocus
  = | { target: 'add' }
    | { target: 'first-field', itemKey: string }
    | { target: 'remove', itemKey: string, removedIndex: number }

/** ListInput 向使用方要的一次改动，等值里真的应用了才播报、才移焦点。 */
interface PendingChange {
  type: 'add' | 'remove'
  announcement: (keys: string[]) => string
  focusedBefore: Element | null
  focus: PendingFocus | null
}

/** 每条记录只留一次请求，最新的排在最后。 */
const pendingChanges = new Map<string, PendingChange>()

function ownerDocument(): Document {
  return groupRef.value?.ownerDocument ?? document
}

function isFocusDetached(doc: Document): boolean {
  const active = doc.activeElement
  return active == null || active === doc.body || active === doc.documentElement
}

function requestChange(itemKey: string, change: PendingChange): void {
  pendingChanges.delete(itemKey)
  pendingChanges.set(itemKey, change)
}

// 让焦点和读屏播报跟着使用方的值走。每次请求等它自己的记录：新增在 key 出现时算应用，
// 删除在 key 消失时算应用。使用方可以晚些、按任意顺序应用，也可以重排或替换别的记录。
watch(() => props.modelValue, (value) => {
  if (pendingChanges.size === 0)
    return
  const keys = value.map(itemKeyOf)
  let latestApplied: PendingChange | null = null
  for (const [itemKey, change] of pendingChanges) {
    if (keys.includes(itemKey) === (change.type === 'add')) {
      pendingChanges.delete(itemKey)
      announce(change.announcement(keys))
      latestApplied = change
    }
  }
  const pending = latestApplied?.focus
  if (latestApplied == null || pending == null)
    return
  const doc = ownerDocument()
  // 用户自己把焦点移到列表所在文档别处的，留在那里。
  if (doc.activeElement !== latestApplied.focusedBefore && !isFocusDetached(doc))
    return
  let target: HTMLElement | null = null
  if (pending.target === 'first-field') {
    target = firstFieldIn(rowElement(pending.itemKey))
  }
  else if (pending.target === 'remove') {
    // 计划落脚的那条也可能在同一次值里被删掉，这时交给现在处在被删那条位置上的记录。
    const neighborKey = keys[Math.min(pending.removedIndex, keys.length - 1)]
    const row = rowElement(pending.itemKey) ?? (neighborKey == null ? null : rowElement(neighborKey))
    target = row?.querySelector<HTMLElement>('[data-list-input-remove]') ?? null
  }
  ;(target ?? addButtonRef.value?.element ?? null)?.focus()
}, { flush: 'post' })

function handleAdd(): void {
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
  emitValue(nextValue, { type: 'add', item, index: props.modelValue.length })
}

function handleUpdate(item: T, index: number, nextItem: T, columnKey?: string): void {
  if (mutationsDisabled.value)
    return
  const nextValue = [...props.modelValue]
  nextValue[index] = nextItem
  emitValue(nextValue, { type: 'update', item: nextItem, previousItem: item, index, columnKey })
}

function handleRemove(item: T): void {
  if (mutationsDisabled.value)
    return
  const itemKey = itemKeyOf(item)
  const index = props.modelValue.findIndex(candidate => itemKeyOf(candidate) === itemKey)
  if (index < 0)
    return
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
  emitValue(nextValue, { type: 'remove', item: props.modelValue[index] as T, index })
}

const handlers = {
  updateItem: (item: T, index: number, nextItem: T, columnKey?: string) => handleUpdate(item, index, nextItem, columnKey),
  remove: (item: T) => handleRemove(item),
}

const fieldStatusFor = (item: T, index: number) => (columnKey: string) => props.getFieldStatus?.(item, columnKey, index)

const ownDescribedBy = computed(() => [descriptionId.value, statusId.value].filter(Boolean).join(' ') || undefined)
const describedBy = computed(() => [ownDescribedBy.value, attrs['aria-describedby']].filter(Boolean).join(' ') || undefined)

// 重复的 key 和列 key 会悄悄毁掉焦点和顺序，所以每次值变化都查一遍并说出来。
watch([() => props.modelValue, () => props.columns, () => props.getItemKey], () => {
  const itemKeys = new Set<string>()
  for (const item of props.modelValue) {
    const key = itemKeyOf(item)
    if (itemKeys.has(key)) {
      console.warn(`ListInput: getItemKey returned duplicate key "${key}". Keys must be unique and stable.`)
      break
    }
    itemKeys.add(key)
  }
  const columnKeys = new Set<string>()
  for (const column of props.columns) {
    if (columnKeys.has(column.key)) {
      console.warn(`ListInput: columns contains duplicate key "${column.key}". Column keys must be unique.`)
      break
    }
    columnKeys.add(column.key)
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
    v-bind="fieldAttrs"
  >
    <div
      v-bind="groupAttrs"
      :id="groupId" ref="groupRef" role="group" :aria-labelledby="groupLabelledBy" :aria-describedby="describedBy"
      :aria-disabled="isDisabled || undefined" :aria-busy="isLoading || undefined"
      class="astryx-list-input" :data-reorderable="reorderScope ? 'true' : undefined"
      :data-handle-placement="handleLayout?.placement"
      :data-handle-reveal="handleLayout == null ? undefined : handleLayout.isAlwaysVisible ? 'always' : 'adaptive'"
      :data-state="isLoading ? 'loading' : isDisabled ? 'disabled' : undefined"
    >
      <ListReorderScope :reorder="reorderScope">
        <ol ref="listRef" :aria-labelledby="labelId" :aria-describedby="ownDescribedBy" class="astryx-list-input__list">
          <li v-if="modelValue.length === 0" data-list-input-motion-key="state:empty" class="astryx-list-input__empty-item">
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

      <div data-list-input-motion-key="action:add" class="astryx-list-input__action-row">
        <div data-list-input-add-content="" class="astryx-list-input__action-content">
          <Button
            ref="addButtonRef" :label="messages.listInput.addItem(itemName)" variant="secondary"
            size="md" width="100%" :is-disabled="isDisabled || hasReachedMax" :is-loading="isLoading"
            @click="handleAdd"
          />
        </div>
      </div>
    </div>
  </Field>
</template>
