import type { FieldPartStylingProps } from '../Field/fieldParts.js'

export type SelectableCardGroupType = 'single' | 'singleClearable' | 'multiple'
export type SelectableCardGroupOrientation = 'horizontal' | 'vertical'

/**
 * Like RadioList and CheckboxList, the group composes Field: `container*`
 * styles the Field box and `control*` the group element that lays out the
 * cards. A `class` or `style` written on the group lands on the Field box.
 */
export interface SelectableCardGroupProps extends FieldPartStylingProps {
  /** The group's visible label and accessible name. */
  label: string
  /** Hides the label visually; it still names the group. */
  isLabelHidden?: boolean
  /** Helper text under the label, linked to the group. */
  description?: string
  /**
   * `single`: a radio group, one value, one Tab stop, arrow keys move and
   * select, and screen readers speak the position ("2 of 3").
   * `singleClearable`: the same, and a click, a tap or Space on the chosen
   * card clears it, so the value becomes `null`; Enter, the arrow keys and
   * focus never clear. `multiple`: a group of checkboxes, any number of
   * values.
   * @default 'single'
   */
  type?: SelectableCardGroupType
  /**
   * The chosen value: one value (`null` while none is chosen) for `single`
   * and `singleClearable`, an array of values for `multiple`. Bind with
   * `v-model`.
   */
  modelValue: string | null | readonly string[]
  /**
   * The name the group's value is submitted under. The radios group by a
   * generated name. Defaults to a generated one.
   */
  htmlName?: string
  /** Disables every card; they stay focusable and announce disabled. */
  isDisabled?: boolean
  /**
   * `horizontal` wraps cards in rows; `vertical` stacks them.
   * @default 'horizontal'
   */
  orientation?: SelectableCardGroupOrientation
}

export interface SelectableCardGroupEmits {
  /**
   * The chosen value changed: one value for `single`, the value or `null`
   * when the chosen card is cleared for `singleClearable`, the new array for
   * `multiple`, with the newest choice last.
   */
  'update:modelValue': [value: string | string[] | null]
  'change': [value: string | string[] | null]
}

export interface SelectableCardGroupSlots {
  /** The cards: SelectableCards, each with a `value` in place of `isSelected`. */
  default?: () => unknown
}
