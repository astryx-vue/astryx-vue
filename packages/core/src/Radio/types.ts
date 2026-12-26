import type { ComputedRef, Ref, VNode } from 'vue'
import type { FieldPartStylingProps } from '../Field/fieldParts.js'
import type { FieldLabelProps, FieldStatusInput, FieldStatusType, FieldStatusVariant } from '../Field/types.js'
import { defineLayerScopedKey } from '../layer/scopedProvide.js'

export type RadioValue = string | number
export type RadioSize = 'sm' | 'md'
export type RadioOrientation = 'horizontal' | 'vertical'
export type RadioStatus = FieldStatusInput
export type RadioStatusType = FieldStatusType
export type RadioChangeEvent = CustomEvent<{ value: RadioValue | null, originalEvent: Event }>

export interface RadioOption {
  value: RadioValue
  label: string
  description?: string
  isDisabled?: boolean
}

export interface RadioGroupProps extends Omit<FieldLabelProps, 'inputId' | 'labelId' | 'descriptionId' | 'isGroupLabel'>, FieldPartStylingProps {
  modelValue: RadioValue | null
  id?: string
  name?: string
  options?: RadioOption[]
  status?: RadioStatus
  statusVariant?: FieldStatusVariant | 'tooltip'
  width?: number | string
  isDisabled?: boolean
  isReadOnly?: boolean
  /**
   * 再次点击、轻触或按 Space 激活已选中项时，是否清空为 `null`。
   * 方向键、Enter 与获焦不会清空；清空后整组仍只占一个 Tab 停靠点。
   * @default false
   */
  isClearable?: boolean
  /**
   * 整组被禁用的原因。和 `isDisabled` 一起用时，悬停或键盘聚焦会显示这段提示，
   * 并用它描述每个选项。整组禁用的选项有没有原因都带 `aria-disabled` 留在 Tab 顺序里，选不中。
   */
  disabledMessage?: string
  /** 只在单选列表里使用。sm 为 20px，md 为 24px。普通 Radio 不传，保持 18px。 */
  size?: RadioSize
  /** 选项排列方向。只在单选列表里默认垂直。 */
  orientation?: RadioOrientation
}

export interface RadioGroupEmits {
  'update:modelValue': [value: RadioValue | null]
  'change': [value: RadioValue | null, event: RadioChangeEvent]
}

export interface RadioListProps extends RadioGroupProps {}

export interface RadioGroupSlots {
  default?: () => VNode[]
  labelIcon?: () => VNode[]
}

export interface RadioProps {
  /**
   * 单选圈相对标签的垂直对齐。`first-line` 让它和换行标签的第一行保持水平，`start` 贴顶。
   * @default 'center'
   */
  align?: 'center' | 'start' | 'first-line'
  value: RadioValue
  label: string
  description?: string
  id?: string
  isDisabled?: boolean
  isReadOnly?: boolean
}

export interface RadioEmits {
  change: [value: RadioValue, event: CustomEvent]
}

export interface RadioSlots {
  labelIcon?: () => VNode[]
  /** 富文本标题。里面的链接可以单独点，不会选中这一项。 */
  label?: () => VNode[]
  /** 富文本说明。 */
  description?: () => VNode[]
  end?: () => VNode[]
}

export interface RadioContext {
  name: ComputedRef<string>
  selectedValue: Readonly<Ref<RadioValue | null>>
  select: (value: RadioValue, event: Event) => void
  /** 可清空单选组中清空为 `null`；非可清空组为 undefined。 */
  clear?: (event: Event) => void
  isClearable?: ComputedRef<boolean>
  isGroupDisabled: ComputedRef<boolean>
  isGroupReadOnly: ComputedRef<boolean>
  isRequired: ComputedRef<boolean>
  /** 组的状态是错误。必填的单选项以它作为 aria-invalid 的依据，不让浏览器自己的无效状态提前显示。 */
  hasErrorStatus: ComputedRef<boolean>
  /** 整组禁用时对外解释用的文字，没传就没有。 */
  disabledMessage: ComputedRef<string | undefined>
  /** 上面那段文字对应的元素 id，给 `aria-describedby` 用。 */
  disabledMessageId: ComputedRef<string | undefined>
  size?: ComputedRef<RadioSize | undefined>
}

export interface RadioFormContext {
  /** 整组禁用，或当前已选中项自身禁用时为 true，整组脱离表单避免提交禁用值并保持同名同组。 */
  detachesFromForm: ComputedRef<boolean>
  /** 已选中且被禁用的选项挂载/显示期间调用；返回释放函数。 */
  holdSelectedDisabled: () => () => void
}

export const radioContextKey = defineLayerScopedKey<RadioContext | undefined>('astryx-radio-context', undefined)
export const radioFormContextKey = defineLayerScopedKey<RadioFormContext | undefined>('astryx-radio-form-context', undefined)
