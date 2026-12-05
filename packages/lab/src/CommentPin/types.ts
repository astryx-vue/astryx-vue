import type { ElementSize } from '@astryx-vue/core'
import type { CommentUser } from '../Comments/types.js'

export interface CommentPinProps {
  /**
   * Accessible action name and visual hover/focus tooltip.
   * Include grouped or unread context when it changes the action's meaning.
   */
  label: string
  /**
   * Ordered participants, lead first. A single marker shows the first. A
   * grouped marker shows distinct IDs as an AvatarGroup of at most three
   * circles: every participant when three or fewer are distinct, otherwise the
   * first two plus an ellipsis overflow circle. Pass every distinct
   * participant so the overflow appears only when more than three people
   * participate. The pin reads each person's `id`, `name`, and `src`, the
   * same `CommentUser` records the Comments family takes.
   */
  participants: readonly [CommentUser, ...CommentUser[]]
  /**
   * Pin height on the element-size scale: `sm` 28px, `md` 32px, `lg` 36px,
   * with 22px, 24px, and 28px participant circles.
   * @default 'sm'
   */
  size?: ElementSize
  /**
   * Total number of threads represented by this marker. Values above one use
   * the grouped presentation and show the exact total.
   * @default 1
   */
  threadCount?: number
  /**
   * Number of represented threads with unread activity. When above zero, an
   * accent status dot appears at the end of the pin: after the thread total,
   * or after the participant on a single pin. Values above `threadCount` are
   * capped.
   * @default 0
   */
  unreadCount?: number
  /**
   * Whether this pin is the selected annotation target, bound with
   * `v-model:isSelected`. Leave it unbound and the pin keeps its own selection.
   */
  isSelected?: boolean
  /**
   * Whether the pin starts selected while `isSelected` stays unbound.
   * @default false
   */
  defaultIsSelected?: boolean
  /** Whether activation is unavailable. */
  isDisabled?: boolean
}

export interface CommentPinEmits {
  'click': [event: MouseEvent]
  /**
   * The requested selection when activation flips it: a click, Enter, or
   * Space. A disabled pin does not emit it.
   */
  'selectedChange': [isSelected: boolean]
  /** v-model:isSelected support. */
  'update:isSelected': [isSelected: boolean]
}
