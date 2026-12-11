import type { ElementSize } from '../SizeContext/SizeContext.js'

/**
 * A person or agent who writes comments, reacts, or acts on the item. A
 * CommentPin's participants and the Comments family take the same records.
 */
export interface CommentUser {
  /** Stable host-owned id, used for equality ("is this my comment?"). */
  id: string
  /** Full display name. Never a viewer-relative label such as "You". */
  name: string
  /**
   * An agent shows its logo (`src`), or square-cornered initials without
   * one, and an Agent badge beside its name in a comment. A CommentPin draws
   * every participant the same way.
   * @default 'person'
   */
  kind?: 'person' | 'agent'
  /** Where the author's name links in a comment, such as their profile. */
  href?: string
  /**
   * Profile picture, or an agent's square logo, as Avatar's `src`. Initials
   * without one.
   */
  src?: string
}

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
   * with 20px, 24px, and 28px participant circles.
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
   * Whether the pin is drawn as the current annotation target: a solid 2px
   * accent outline outside the pin. Visual only; it sets no ARIA. Pass the
   * open state of the area the pin opens.
   * @default false
   */
  isHighlighted?: boolean
  /**
   * Whether activation is unavailable. The pin stays focusable and runs no
   * caller listener except focus and blur.
   * @default false
   */
  isDisabled?: boolean
}

export interface CommentPinEmits {
  /** The pin was activated: a click, Enter, or Space. A disabled pin does not emit it. */
  click: [event: MouseEvent]
}
