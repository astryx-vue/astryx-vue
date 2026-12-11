import type { VNode } from 'vue'
import type { CardElevation, CardProps, CardVariant } from '../Card/types.js'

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
}
