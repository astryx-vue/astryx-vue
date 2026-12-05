<script setup lang="ts" generic="T extends string">
import type { FieldStatusInput, PopoverPlacement, Reorderable } from '@astryx-vue/core'
import type { Ref } from 'vue'
import type { TransferListOption } from './types.js'
import {
  unstable_adaptReorderable as adaptReorderable,
  Button,
  ComplexSelector,
  unstable_reorderableOptions as reorderableOptions,
  transferListSelectorMessages,
  useComponentMessages,
} from '@astryx-vue/core'
import { computed, ref, watch } from 'vue'
import { moveValue } from './transferItems.js'
import TransferList from './TransferList.vue'
import TransferListBusyProvider from './TransferListBusyProvider.vue'
import '../../styles/transfer-list-selector.css'

defineOptions({ name: 'AstryxTransferListSelector' })

const props = withDefaults(defineProps<{
  label: string
  modelValue?: readonly T[]
  options: readonly TransferListOption<T>[]
  description?: string
  isLabelHidden?: boolean
  isOptional?: boolean
  isRequired?: boolean
  isDisabled?: boolean
  isLoading?: boolean
  labelTooltip?: string
  status?: FieldStatusInput
  statusVariant?: 'attached' | 'detached' | 'tooltip'
  size?: 'sm' | 'md' | 'lg'
  width?: number | string
  placement?: PopoverPlacement
  triggerLabel?: string
  selectedLabel?: string
  availableLabel?: string
  hasSearch?: boolean
  searchLabel?: string
  searchPlaceholder?: string
  /**
   * 已选项可以重排：传 `createReorderable` 或 `useReorderable` 做的对象。立即提交时每次挪动交给它的 `onReorder`；
   * 分段提交时挪动先落在草稿里，按 Apply 才提交，按 Cancel 丢掉。
   */
  reorderable?: Reorderable<T>
  /** 没传 `reorderable` 时用内置的重排，挪动和搬运一样走提交。默认 true。 */
  isReorderable?: boolean
  hasSelectAll?: boolean
  hasClear?: boolean
  selectedEmptyText?: string
  availableEmptyText?: string
  /** 搜索在某一栏里一个都没匹配到时显示的文案。要放链接或按钮时用 `#emptySearch` 插槽。 */
  emptySearchText?: string
  /** `immediate` 每次改动立刻生效，`staged` 等用户按 Apply。 */
  commitBehavior?: 'immediate' | 'staged'
  applyLabel?: string
  cancelLabel?: string
}>(), {
  modelValue: () => [],
  reorderable: undefined,
  isReorderable: undefined,
  commitBehavior: 'immediate',
})

const emit = defineEmits<{
  'update:modelValue': [value: readonly T[]]
  'change': [value: readonly T[]]
  'changeAction': [value: readonly T[]]
  'openChange': [isOpen: boolean]
}>()

/** 弹层和字段的默认宽度：留出 32px 的视口空隙，再宽不超过 41rem。 */
const DEFAULT_SELECTOR_WIDTH = 'min(41rem, calc(100vw - 32px))'

const messages = useComponentMessages({ transferListSelector: transferListSelectorMessages })

const applyLabel = computed(() => props.applyLabel ?? messages.value.transferListSelector.apply)
const cancelLabel = computed(() => props.cancelLabel ?? messages.value.transferListSelector.cancel)
const triggerLabel = computed(() => props.triggerLabel ?? messages.value.transferListSelector.triggerLabel(props.modelValue.length))

const resolvedWidth = computed(() => typeof props.width === 'number' ? `${props.width}px` : (props.width ?? DEFAULT_SELECTOR_WIDTH))
/** 弹层内容和字段同宽、去掉内边距，两栏贴到弹层边上；高度留出视口空隙，自己不滚。 */
const contentStyle = computed(() => ({
  width: resolvedWidth.value,
  maxWidth: resolvedWidth.value,
  maxHeight: 'calc(100vh - 32px)',
  padding: '0',
  overflow: 'hidden',
  borderRadius: 'inherit',
}))

/** 分段提交时先放在这里，按 Apply 才真正提交。 */
const draftValue = ref<readonly T[]>([...props.modelValue]) as Ref<readonly T[]>
const draftSource = { value: [...props.modelValue] as readonly T[], commitBehavior: props.commitBehavior }
const isOpen = ref(false)

function areOrderedValuesEqual(first: readonly T[], second: readonly T[]): boolean {
  return first.length === second.length && first.every((item, index) => item === second[index])
}

function resetDraft(): void {
  draftValue.value = [...props.modelValue]
}

// 外面换了已选值、或换了提交方式，暂存草稿都要丢掉。同步执行，避免先画出旧草稿再闪一下。
watch(
  () => [props.modelValue, props.commitBehavior] as const,
  () => {
    if (!areOrderedValuesEqual(draftSource.value, props.modelValue) || draftSource.commitBehavior !== props.commitBehavior) {
      draftSource.value = [...props.modelValue]
      draftSource.commitBehavior = props.commitBehavior
      resetDraft()
    }
  },
  { flush: 'sync', deep: false },
)

function onOpenChange(next: boolean): void {
  // 关掉之后草稿作废，下次打开回到外面的值。
  if (isOpen.value && !next)
    resetDraft()
  isOpen.value = next
  emit('openChange', next)
}

function handleTransferChange(nextValue: readonly T[], commit: (value: readonly T[]) => void, isBusy: boolean): void {
  // 提交中不接收新的搬运：一次待处理的动作不该叠第二次。
  if (isBusy || props.isDisabled)
    return
  if (props.commitBehavior === 'staged') {
    draftValue.value = [...nextValue]
    return
  }
  commit([...nextValue])
}

/** 当前这次渲染里选择器是不是正在提交。重排对象的挪动在提交中直接忽略。 */
let isBusy = false

/**
 * 调用方的重排对象，挪动改成对着选择器：分段提交时挪草稿，立即提交时交给调用方，
 * 能不能挪仍听调用方的 `isReorderable`。引擎是调用方对象自带的，调用方的 `start` 也能找到列表。
 */
const reorderable = computed(() => {
  const source = props.reorderable
  if (source == null)
    return undefined
  const owner = reorderableOptions(source)
  return adaptReorderable(source, {
    onReorder: (move) => {
      if (isBusy || props.isDisabled)
        return
      if (props.commitBehavior === 'staged')
        draftValue.value = moveValue(draftValue.value, move.key, move.to)
      else
        owner.onReorder(move)
    },
    isReorderable: owner.isReorderable,
  })
})

function selectorReorderable(busy: boolean): Reorderable<T> | undefined {
  isBusy = busy
  return reorderable.value
}

function applyStaged(commit: (value: readonly T[]) => void, close: () => void): void {
  if (!areOrderedValuesEqual(draftValue.value, props.modelValue))
    commit([...draftValue.value])
  close()
}

function cancelStaged(close: () => void): void {
  resetDraft()
  close()
}
</script>

<template>
  <ComplexSelector
    :label="label" :model-value="modelValue" :trigger-label="triggerLabel"
    :description="description" :is-label-hidden="isLabelHidden" :is-optional="isOptional"
    :is-required="isRequired" :is-disabled="isDisabled" :is-loading="isLoading"
    :label-tooltip="labelTooltip" :status="status" :status-variant="statusVariant"
    :size="size" :width="resolvedWidth" :placement="placement"
    :popup-width="resolvedWidth" :content-style="contentStyle"
    @update:model-value="emit('update:modelValue', $event)"
    @change="emit('change', $event)"
    @change-action="emit('changeAction', $event)"
    @open-change="onOpenChange"
  >
    <template #default="{ value: appliedValue, commit, close, state }">
      <div :aria-busy="state.isBusy || undefined" :data-busy="state.isBusy || undefined" class="astryx-transfer-list-selector__surface">
        <fieldset class="astryx-transfer-list-selector__fieldset" :aria-disabled="isDisabled ? 'true' : undefined">
          <TransferListBusyProvider :is-busy="state.isBusy">
            <TransferList
              :label="label" is-label-hidden :options="options" :is-disabled="isDisabled"
              :model-value="commitBehavior === 'staged' ? draftValue : appliedValue"
              :selected-label="selectedLabel" :available-label="availableLabel" :has-search="hasSearch"
              :search-label="searchLabel" :search-placeholder="searchPlaceholder"
              :reorderable="selectorReorderable(state.isBusy)" :is-reorderable="isReorderable" :has-select-all="hasSelectAll" :has-clear="hasClear"
              :selected-empty-text="selectedEmptyText" :available-empty-text="availableEmptyText"
              :empty-search-text="emptySearchText"
              @change="handleTransferChange($event, commit, state.isBusy)"
            >
              <template v-if="$slots.option" #option="scope">
                <slot name="option" :option="scope.option" />
              </template>
              <template v-if="$slots.emptySearch" #emptySearch>
                <slot name="emptySearch" />
              </template>
            </TransferList>
          </TransferListBusyProvider>
        </fieldset>

        <div v-if="commitBehavior === 'staged'" class="astryx-transfer-list-selector__footer">
          <Button
            :label="cancelLabel" variant="ghost" size="sm"
            @click="cancelStaged(close)"
          />
          <Button
            :label="applyLabel" variant="primary" size="sm"
            :is-disabled="isDisabled || state.isBusy" :is-loading="state.isBusy"
            @click="applyStaged(commit, close)"
          />
        </div>
      </div>
    </template>
  </ComplexSelector>
</template>
