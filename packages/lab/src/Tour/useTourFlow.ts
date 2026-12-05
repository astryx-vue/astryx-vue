import type { ComputedRef, ShallowRef } from 'vue'
import type { TourEndReason, TourProps, TourStep } from './types.js'
import { computed, onMounted, ref, shallowRef, toValue, watch } from 'vue'

/** 正在显示的一步。 */
export interface ShownStep {
  id: string
  /** 开始时读到的步骤；步骤离开数组后还用它画最后一帧。 */
  step: TourStep
  /** 开始时读到的锚点。缺了锚点或者本来就没有时为 null，说明框居中。 */
  anchor: HTMLElement | null
  /** 这一步开始时焦点要不要移进说明框：不移的话改成礼貌播报标题。 */
  movesFocus: boolean
  /** 每次开始加一，同一步再开始一次也算新的开始。 */
  start: number
}

export interface TourFlowEmit {
  (event: 'update:activeId', id: string): void
  (event: 'end', reason: TourEndReason): void
  (event: 'missingAnchor', id: string): void
}

export interface TourFlow {
  steps: ComputedRef<TourStep[]>
  shown: ShallowRef<ShownStep | null>
  /** 显示中的一步的最新数据：数组里还有就读数组里的。 */
  shownStep: ComputedRef<TourStep | null>
  shownIndex: ComputedRef<number>
  /** 这一步的 `showAction` 还没完成：不显示说明框，按钮也不换步。 */
  isPending: Readonly<ShallowRef<boolean>>
  next: () => void
  back: () => void
  end: (reason: TourEndReason) => void
}

function uniqueSteps(steps: readonly TourStep[]): TourStep[] {
  const seen = new Set<string>()
  return steps.filter((step) => {
    if (seen.has(step.id))
      return false
    seen.add(step.id)
    return true
  })
}

/** `former` 里排在 `id` 后面、`ids` 里还在的第一步。后面没有时是 null，`id` 本来就不是步骤时是 undefined。 */
function nextSurvivor(former: readonly string[], id: string, ids: readonly string[]): string | null | undefined {
  const index = former.indexOf(id)
  if (index < 0)
    return undefined
  return former.slice(index + 1).find(item => ids.includes(item)) ?? null
}

function isInDocument(element: HTMLElement | null | undefined): element is HTMLElement {
  return element != null && element.isConnected
}

/**
 * Tour 的步骤流转：应用管当前一步（`activeId`），这里负责跑 `showAction`、读锚点、
 * 处理缺失的锚点、接替被拿掉的当前一步，以及上一步、下一步要去哪。
 */
export function useTourFlow(
  props: Readonly<TourProps>,
  emit: TourFlowEmit,
  options: { holdsFocus: () => boolean },
): TourFlow {
  const steps = computed(() => uniqueSteps(props.steps))
  const ids = computed(() => steps.value.map(step => step.id))

  // 当前一步离开数组时，由它后面还在的那一步接替，直到应用改了 activeId。
  const effectiveId = ref<string | null>(null)
  let knownIds: readonly string[] = []
  watch([() => props.activeId, ids], ([activeId, currentIds]) => {
    if (activeId == null) {
      effectiveId.value = null
      knownIds = currentIds
      return
    }
    if (currentIds.includes(activeId)) {
      effectiveId.value = activeId
      knownIds = currentIds
      return
    }
    const former = knownIds.includes(activeId) ? knownIds : []
    const next = nextSurvivor(former, activeId, currentIds)
    if (next === undefined) {
      effectiveId.value = null
      return
    }
    if (next === null) {
      effectiveId.value = null
      emit('end', 'complete')
      return
    }
    effectiveId.value = next
    emit('update:activeId', next)
  }, { immediate: true, flush: 'sync' })

  const shown = shallowRef<ShownStep | null>(null)
  const isPending = shallowRef(false)
  // 下一次开始的方向：按「上一步」时往回，其余都往前。跳过缺锚点的步骤时沿着这个方向走。
  let travel: { id: string, direction: 'forward' | 'back' } | null = null
  let lastShownId: string | null = null
  let reportedMissing: string | null = null
  let starts = 0

  function skipFrom(step: TourStep, direction: 'forward' | 'back'): void {
    const index = steps.value.findIndex(item => item.id === step.id)
    const target = steps.value[direction === 'back' ? index - 1 : index + 1]
    if (target != null) {
      travel = { id: target.id, direction }
      emit('update:activeId', target.id)
    }
    else if (direction === 'forward') {
      emit('end', 'complete')
    }
    else if (lastShownId != null && steps.value.some(item => item.id === lastShownId)) {
      emit('update:activeId', lastShownId)
    }
    else {
      emit('end', 'complete')
    }
  }

  // 上一次开始的作废开关：换了一步，还在等 showAction 的那一步就不再显示。
  let cancelStart: (() => void) | null = null

  async function startStep(id: string | null): Promise<void> {
    cancelStart?.()
    let isStale = false
    cancelStart = () => {
      isStale = true
    }
    if (reportedMissing !== id)
      reportedMissing = null
    if (id == null) {
      shown.value = null
      isPending.value = false
      return
    }
    const step = steps.value.find(item => item.id === id)
    if (step == null)
      return
    const direction = travel?.id === id ? travel.direction : 'forward'
    travel = null
    const heldFocus = options.holdsFocus()

    let isRejected = false
    let pending: unknown
    try {
      pending = step.showAction?.()
    }
    catch {
      isRejected = true
    }
    if (pending != null && typeof (pending as Promise<void>).then === 'function') {
      isPending.value = true
      try {
        await pending
      }
      catch {
        isRejected = true
      }
      if (isStale)
        return
      isPending.value = false
    }

    // 放进响应式数组的步骤，anchorRef 会被解包成元素或 null：null 也算这一步有锚点、只是缺了。
    const hasAnchor = step.anchorRef !== undefined
    const anchor = hasAnchor ? (toValue(step.anchorRef) ?? null) : null
    const isMissing = isRejected || (hasAnchor && !isInDocument(anchor))
    if (isMissing) {
      if (reportedMissing !== step.id) {
        reportedMissing = step.id
        emit('missingAnchor', step.id)
      }
      if (props.missingAnchorBehavior === 'endTour') {
        emit('end', 'complete')
        return
      }
      if (props.missingAnchorBehavior === 'skipStep') {
        skipFrom(step, direction)
        return
      }
    }
    lastShownId = step.id
    starts += 1
    shown.value = {
      id: step.id,
      step,
      anchor: isMissing ? null : anchor,
      movesFocus: props.hasBackdrop === true || heldFocus || options.holdsFocus(),
      start: starts,
    }
  }

  // 锚点的模板 ref 在挂载后才有值，所以第一步在挂载后开始。
  let isMounted = false
  onMounted(() => {
    isMounted = true
    void startStep(effectiveId.value)
  })
  watch(effectiveId, (id) => {
    if (isMounted)
      void startStep(id)
  }, { flush: 'post' })

  const shownStep = computed(() => {
    const current = shown.value
    if (current == null)
      return null
    return steps.value.find(item => item.id === current.id) ?? current.step
  })
  const shownIndex = computed(() => {
    const current = shown.value
    return current == null ? -1 : ids.value.indexOf(current.id)
  })

  function next(): void {
    if (isPending.value || shown.value == null)
      return
    const target = steps.value[shownIndex.value + 1]
    if (target == null)
      emit('end', 'complete')
    else
      emit('update:activeId', target.id)
  }

  function back(): void {
    const target = steps.value[shownIndex.value - 1]
    if (target == null || isPending.value)
      return
    travel = { id: target.id, direction: 'back' }
    emit('update:activeId', target.id)
  }

  return {
    steps,
    shown,
    shownStep,
    shownIndex,
    isPending,
    next,
    back,
    end: reason => emit('end', reason),
  }
}
