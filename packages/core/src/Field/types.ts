import type { Component, VNode } from 'vue'
import type { IconName } from '../Icon/types.js'

export type FieldStatusType = 'error' | 'warning' | 'success'
export type FieldStatusVariant = 'attached' | 'detached'
/** 字段控件把状态说明放在哪：`attached`、`detached`，或 `tooltip`（不画说明框，由控件自己的状态图标按钮显示）。 */
export type FieldStatusPlacement = FieldStatusVariant | 'tooltip'

export interface FieldStatusInput {
  type: FieldStatusType
  message?: string
  messageId?: string
}

export interface FieldLabelProps {
  label: string
  inputId: string
  labelId?: string
  isGroupLabel?: boolean
  isLabelHidden?: boolean
  isDisabled?: boolean
  isOptional?: boolean
  isRequired?: boolean
  /** 标签下面的说明文字。要放链接、按钮等富内容时改用 `description` 插槽。 */
  description?: string
  descriptionId?: string
  /** 语义图标名（如 `'search'`），或一个图标组件。 */
  labelIcon?: IconName | Component
  labelTooltip?: string
  optionalLabel?: string
  requiredLabel?: string
  /**
   * 额外的主题目标 class，加在字段标签上，和 `astryx-field-label` 同时存在。
   * 复选框用 `astryx-checkbox-label`，开关用 `astryx-switch-label`。
   */
  targetClass?: string
}

export interface FieldProps extends FieldLabelProps {
  status?: FieldStatusInput
  /** Tooltip leaves the message accessible but hides the inline status box. */
  statusVariant?: FieldStatusPlacement
  width?: number | string
}

export interface FieldStatusProps {
  type: FieldStatusType
  message: string
  variant?: FieldStatusVariant
  isVisuallyHidden?: boolean
}

export interface FieldSlotProps {
  inputId: string
  /** 字段标签元素的 id。 */
  labelId: string
  /**
   * 控件 `aria-labelledby` 用的 id：字段自己的标签；在 InputGroup 里，组标签排在前面。
   * 字段没有标签、也不在带标签的组里时为空。
   */
  labelledBy?: string
  descriptionId?: string
  statusId?: string
  /** 控件 `aria-describedby` 用的 id：字段的说明和状态；在 InputGroup 里，组的说明和状态排在前面。 */
  describedBy?: string
}

export interface FieldLabelSlots {
  labelIcon?: () => VNode[]
  /**
   * 富内容说明，比如带链接或按钮的说明，优先于 `description` 属性。
   * 点在说明里的链接、按钮上不会让字段控件聚焦或被激活。
   */
  description?: () => VNode[]
}

export interface FieldSlots extends FieldLabelSlots {
  default: (props: FieldSlotProps) => VNode[]
}
