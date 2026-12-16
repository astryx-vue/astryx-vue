import type { ComponentPublicInstance, ComputedRef } from 'vue'
import { computed, hasInjectionContext, shallowRef, watch } from 'vue'
import { useInputGroupContext } from '../InputGroup/context.js'

export interface GroupRejectionMessage {
  /** 字段自己的拒绝说明交给所在 InputGroup 的状态区显示，字段自己不再显示这句话。 */
  isHanded: ComputedRef<boolean>
  /** 字段的 alert 不念：组状态区已经念过，或者组还没收下这句话。 */
  isAlertSilent: ComputedRef<boolean>
  /** 绑在字段 alert 元素上的模板 ref，组按它排字段的先后。 */
  alertRef: (element: Element | ComponentPublicInstance | null) => void
  /** 组的说明和状态区 id，接进字段输入框的 `aria-describedby`。不在组里时为空。 */
  groupDescribedBy: ComputedRef<string | undefined>
}

function toElement(target: Element | ComponentPublicInstance | null): Element | null {
  if (target == null || target instanceof Element)
    return target
  return target.$el instanceof Element ? target.$el : null
}

interface Heard {
  message: string | null
  /** 最近一次状态区还没显示这条拒绝时，状态区显示的类型和说明。 */
  statusKey: string | null
  isHeard: boolean
}

/**
 * 把组内字段自己的拒绝说明交给所在的 InputGroup。组的状态区显示按先后排最前的那条，
 * 除非组自己带着有说明的 error 状态。字段的 alert 只在还没有状态区念过这条拒绝时带上说明。
 * `message` 在字段没有自己的说明（比如调用方的 error 说明顶替了它）时传 `null`。
 */
export function useGroupRejectionMessage(message: () => string | null): GroupRejectionMessage {
  const inputGroup = hasInjectionContext() ? useInputGroupContext() : null
  const group = inputGroup?.memberRejections
  const memberId = Symbol('InputGroupMember')
  const alertElement = shallowRef<Element | null>(null)

  const ownMessage = computed(() => group?.isLinked.value ? message() : null)
  // 组在 alert 元素挂上之后才收下说明，晚一拍；这期间 alert 先不念，免得和组状态区抢着念同一句。
  watch([ownMessage, alertElement], ([current, element], _, onCleanup) => {
    if (group != null && current != null && element != null)
      onCleanup(group.hold(memberId, element, current))
  }, { flush: 'post', immediate: true })

  const statusKey = computed(() => group?.statusKey.value ?? null)
  const isHeld = computed(() => ownMessage.value != null
    && group?.held.value.some(entry => entry.memberId === memberId && entry.message === ownMessage.value) === true)
  const isShown = computed(() => isHeld.value && group?.shownMemberId.value === memberId)

  // 状态区开始显示这条说明、而且显示的文字变了，才算状态区念过它。
  const heard = shallowRef<Heard>({ message: null, statusKey: null, isHeard: false })
  watch([ownMessage, statusKey], ([current, key]) => {
    const previous = heard.value
    if (previous.message !== current) {
      heard.value = { message: current, statusKey: key, isHeard: false }
    }
    else if (current != null && !previous.isHeard && previous.statusKey !== key) {
      const shown = isShown.value
      heard.value = { message: current, statusKey: shown ? previous.statusKey : key, isHeard: shown }
    }
  }, { flush: 'sync', immediate: true })

  return {
    isHanded: computed(() => ownMessage.value != null),
    isAlertSilent: computed(() => ownMessage.value != null && (!isHeld.value || heard.value.isHeard)),
    alertRef: (target) => {
      alertElement.value = toElement(target)
    },
    groupDescribedBy: computed(() => inputGroup?.describedBy.value),
  }
}
