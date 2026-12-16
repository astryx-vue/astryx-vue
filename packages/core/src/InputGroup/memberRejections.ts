import type { ComputedRef } from 'vue'
import type { FieldStatusInput } from '../Field/types.js'
import type { InputGroupMemberRejection, InputGroupMemberRejections } from './context.js'
import { computed, shallowRef } from 'vue'

const NONE: readonly InputGroupMemberRejection[] = []

/** 收着拒绝的字段，按文档先后排。 */
function membersInTreeOrder(positions: Map<symbol, Element>): symbol[] {
  return [...positions]
    .sort(([, a], [, b]) => a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1)
    .map(([memberId]) => memberId)
}

function inMemberOrder(rejections: readonly InputGroupMemberRejection[], memberIds: symbol[]): readonly InputGroupMemberRejection[] {
  if (rejections.length === 0)
    return NONE
  return [...rejections].sort((a, b) => memberIds.indexOf(a.memberId) - memberIds.indexOf(b.memberId))
}

export interface MemberRejectionStatus {
  /** 交给组内字段的连接。 */
  link: InputGroupMemberRejections
  /** 组状态区实际显示的状态：排在最前的拒绝，或者组自己的状态。 */
  shownStatus: ComputedRef<FieldStatusInput | undefined>
}

/**
 * 组内输入框自己的拒绝说明，按字段先后排，挑出组状态区要显示的那条。
 * 组自己带说明的 error 状态始终留着；warning、success、不带说明的 error 在拒绝期间让位。
 * 每次收下和放开都重新按文档顺序排，挪了位置的字段也排得对。
 */
export function useMemberRejections(
  status: () => FieldStatusInput | undefined,
  isLinked: () => boolean,
): MemberRejectionStatus {
  const held = shallowRef(NONE)
  const positions = new Map<symbol, Element>()

  function hold(memberId: symbol, position: Element, message: string): () => void {
    positions.set(memberId, position)
    held.value = inMemberOrder([...held.value.filter(entry => entry.memberId !== memberId), { memberId, message }], membersInTreeOrder(positions))
    return () => {
      positions.delete(memberId)
      held.value = inMemberOrder(held.value.filter(entry => entry.memberId !== memberId), membersInTreeOrder(positions))
    }
  }

  const shownMember = computed(() => {
    const own = status()
    // 应用自己措辞的 error 说明留着。
    return own?.type === 'error' && own.message ? undefined : held.value[0]
  })
  const shownStatus = computed<FieldStatusInput | undefined>(() =>
    shownMember.value ? { type: 'error', message: shownMember.value.message } : status())

  return {
    link: {
      isLinked: computed(isLinked),
      held,
      shownMemberId: computed(() => shownMember.value?.memberId ?? null),
      statusKey: computed(() => shownStatus.value?.message ? `${shownStatus.value.type}:${shownStatus.value.message}` : null),
      hold,
    },
    shownStatus,
  }
}
