import type { VNode, VNodeChild } from 'vue'
import type { CardElevation, CardProps, CardVariant } from '../Card/types.js'
import type { IndicatorState } from '../Indicator/types.js'

/** `renderIndicator` 第一个参数：与 `RadioIndicator` / `CheckboxIndicator` 一致的属性。 */
export interface SelectableCardIndicatorProps {
  state: IndicatorState<'singleSelection'>
  isDisabled: boolean
}

/** `renderIndicator` 第二个参数：输入类型与默认主题指示器。 */
export interface SelectableCardIndicatorDetails {
  inputType: 'radio' | 'checkbox'
  defaultIndicator: VNode
}

/** `SelectableCardIndicatorState` 作用域插槽暴露的状态。 */
export interface SelectableCardIndicatorStateValue {
  /** 鼠标或手写笔是否悬停在卡片上（触屏不触发）。 */
  isHovered: boolean
  /** 卡片内部原生 input 是否获焦。 */
  isFocused: boolean
  /** 在组内按 DOM 顺序计算的 0 基下标；独立卡片或挂载前为 `undefined`。 */
  index: number | undefined
}

export interface SelectableCardIndicatorStateSlots {
  default?: (state: SelectableCardIndicatorStateValue) => VNodeChild
}

export interface SelectableCardIndicatorSlotProps extends SelectableCardIndicatorProps, SelectableCardIndicatorDetails {}

export interface SelectableCardProps extends Pick<CardProps, 'padding' | 'width' | 'height' | 'maxWidth'> {
  /**
   * Accessible name of the card's checkbox. Name the option the card stands
   * for: a screen reader announces it with the checked state.
   */
  label: string
  /**
   * Whether the card is selected. Bind with `v-model:isSelected`. Leave it
   * out on a card with a `value`, which its card group selects.
   */
  isSelected?: boolean
  /**
   * The value this card stands for in the value of the card group around it.
   * A `value` without `isSelected` makes the card a member of that group: the
   * group gives it its selection, its input and its disabled default. Outside
   * a group, such a card is unselected and inert. A card that binds
   * `isSelected` stays standalone, and its `value` does not reach its root.
   */
  value?: string
  /**
   * Whether the card ignores activation. In a card group, a disabled group
   * disables every member card, and an enabled group does not enable a card
   * that disables itself.
   * @default false
   */
  isDisabled?: boolean
  /**
   * 替代标签位置的输入框（`TextInput` 或 `TextArea`），用于「其他」选项场景。
   * 卡片的 `label` 会作为它的可访问名和占位符；聚焦或键入时自动选中卡片；
   * 仅在卡片被选中时留在 Tab 顺序内。也可通过 `#labelField` 插槽传入。
   */
  labelField?: VNodeChild
  /**
   * 自定义卡片起始位置的装饰性指示器（`aria-hidden`），传入 `() => null` 可隐藏。
   * 未传时默认绘制主题的 `RadioIndicator`（单选组）或 `CheckboxIndicator`（复选/独立）。
   */
  renderIndicator?: (
    props: SelectableCardIndicatorProps,
    details: SelectableCardIndicatorDetails,
  ) => VNodeChild
  /**
   * Background variant, forwarded to `Card`.
   * @default 'default'
   */
  variant?: CardVariant
  /**
   * Resting shadow, forwarded to `Card`.
   * @default 'none'
   */
  elevation?: CardElevation
}

/**
 * A SelectableCard in a card group: a `value` in place of `isSelected`. The
 * group gives the card its selection, its input and its disabled default.
 */
export interface SelectableCardMemberProps extends Omit<SelectableCardProps, 'isSelected' | 'value'> {
  /** The value this card stands for in the group's value. */
  value: string
  isSelected?: never
}

export interface SelectableCardEmits {
  /**
   * Emitted with the next selected state of a standalone card.
   * `update:isSelected` is emitted with it. A member card reports through its
   * group instead.
   */
  'change': [isSelected: boolean]
  'update:isSelected': [isSelected: boolean]
}

export interface SelectableCardSlots {
  /** Card body. Nested buttons and links keep their own activation. */
  default?: () => VNode[]
  /** 替代标签位置的 `TextInput` 或 `TextArea`，作用同 `labelField` prop。 */
  labelField?: () => VNodeChild
  /** 自定义起始位置指示器，作用同 `renderIndicator`。 */
  indicator?: (props: SelectableCardIndicatorSlotProps) => VNodeChild
}
