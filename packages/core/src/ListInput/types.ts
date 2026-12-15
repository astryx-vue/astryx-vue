import type { VNodeChild } from 'vue'
import type { AnimatedLayout } from '../composables/useAnimatedLayout.js'
import type { FieldPartStylingProps } from '../Field/fieldParts.js'
import type { FieldStatusInput } from '../Field/types.js'
import type { Reorderable } from '../reorderable/createReorderable.js'
import type { ColumnWidth } from '../Table/types.js'

/** 一格、一条记录或整个列表的校验状态。 */
export type ListInputStatus = Pick<FieldStatusInput, 'type' | 'message'>

/** 一次列表改动。`update` 里 `columnKey` 是触发改动的列。挪动不在这里，交给 `reorderable` 的 `onReorder`。 */
export type ListInputChange<T>
  = | { type: 'add', item: T, index: number }
    | { type: 'update', item: T, previousItem: T, index: number, columnKey?: string }
    | { type: 'remove', item: T, index: number }

/** 单元格渲染器拿到的、和位置有关的上下文。 */
export interface ListInputValueContext<T> {
  /** 当前记录。 */
  item: T
  /** 当前可见位置，从 0 开始。 */
  index: number
  /** 单元格的无障碍名，已经带上这是第几条。 */
  label: string
  /** 永远是 `true`：列名由 ListInput 自己画，字段不用再画一遍。 */
  isLabelHidden: boolean
}

export interface ListInputRenderContext<T> extends ListInputValueContext<T> {
  /** 这一格自己的校验状态。 */
  status?: ListInputStatus
  /** 交给 Astryx 输入控件，让它用自带的提示气泡显示状态。 */
  statusVariant: 'tooltip'
  isDisabled: boolean
  isLoading: boolean
  /** 换掉这一条记录。`columnKey` 不传时用当前列的 key。 */
  updateItem: (nextItem: T, columnKey?: string) => void
}

export interface ListInputColumn<T> {
  /** 列标识，同时传给 `getFieldStatus`。 */
  key: string
  /** 列名。只在第一条上显示；行堆叠时每条都显示。 */
  header: string
  /** 列宽，用 Table 的 `proportional()` 或 `pixel()` 写。默认是比例列，最小 140px。 */
  width?: ColumnWidth
  /** 画这一格的输入控件。 */
  renderInput: (context: ListInputRenderContext<T>) => VNodeChild
}

/**
 * 和 CheckboxList、RadioList 一样，ListInput 由 Field 组成：`container*` 落在 Field 外框，
 * `control*` 落在放记录和「添加」的 `role="group"` 元素上。根上写的 `class`、`style` 落在 Field 外框。
 */
export interface ListInputProps<T> extends FieldPartStylingProps {
  /** 列表的可见标签，也是无障碍名。 */
  label: string
  description?: string
  modelValue?: T[]
  /** 每条记录的唯一键，用来保持焦点和顺序。 */
  getItemKey: (item: T) => string | number
  /** 点「添加」时造一条新记录。 */
  createItem: () => T
  columns: ListInputColumn<T>[]
  /** 一条记录的单数名词，用在操作名和播报里。不传时用当前语言翻译好的「item」（中文是「条目」）。 */
  itemName?: string
  /** 整个列表的校验状态。 */
  status?: ListInputStatus
  /** 一条记录整体的校验状态，显示在该行下方。 */
  getItemStatus?: (item: T, index: number) => ListInputStatus | undefined
  /** 单格的校验状态，交给对应的输入控件。 */
  getFieldStatus?: (item: T, columnKey: string, index: number) => ListInputStatus | undefined
  /**
   * 让记录可以重排：传 `createReorderable` / `useReorderable` 造的对象，键就是 `getItemKey` 的返回值。
   * 每条记录末尾是 core List 的重排手柄：手指按住片刻再拖，鼠标直接拖，点一下进入重排模式后用方向键挪。
   * 对象的 `isReorderable(key)` 决定哪些记录能动，每次挪动交给它的 `onReorder({ key, to })`，
   * `to` 是挪完后这条记录在 `modelValue` 里的下标。不传时记录保持原有顺序。
   */
  reorderable?: Reorderable
  /**
   * `useAnimatedLayout({ containerRef })` 返回的句柄。传了它，添加和删除走和 List 一样的布局动效：
   * 新记录入场，删掉的记录原地收起，后面的记录和列表之后的内容滑到新位置。不传时列表立即变化。
   */
  animatedLayout?: AnimatedLayout
  isDisabled?: boolean
  /** 列表正忙：所有改动都被挡住，但值仍然可读。 */
  isLoading?: boolean
  /** 最多几条。到上限时「添加」禁用，但删除照常可用。 */
  maxItems?: number
  isLabelHidden?: boolean
  isOptional?: boolean
  isRequired?: boolean
}

export interface ListInputEmits<T> {
  'update:modelValue': [value: T[]]
  'change': [value: T[], change: ListInputChange<T>]
}
