import type { MaybeRefOrGetter } from 'vue'
import type { HoverIntent } from './hoverIntent.js'
import type { TooltipFocusTrigger, TooltipTouchTrigger } from './types.js'
import type { UseTooltipOptions, UseTooltipReturn } from './useTooltipTypes.js'
import { computed, inject, onMounted, onScopeDispose, shallowRef, toValue, watch } from 'vue'
import { trackInteractionModality } from '../composables/internal/interactionModality.js'
import { useTouchTriggerInternal } from '../composables/internal/useTouchTriggerInternal.js'
import { useAnnounce } from '../composables/useAnnounce.js'
import { useLayer } from '../composables/useLayer.js'
import { useHoverLayerDismiss } from '../layer/useHoverLayerDismiss.js'
import { listenOutside, listenPressEnd } from './documentListeners.js'
import { createHoverArrival } from './hoverArrival.js'
import { HoverGestureRecognizer } from './hoverIntent.js'
import { renderedText } from './renderedText.js'
import { createFocusGate, opensOnFocus } from './tooltipFocusRules.js'
import { resolveTooltipMaxWidth } from './tooltipMaxWidth.js'
import { answerPresentInterest, tooltipPresentInterestKey } from './tooltipPresentInterest.js'
import { useTriggerDescription } from './triggerDescription.js'

export type { UseTooltipOptions, UseTooltipReturn } from './useTooltipTypes.js'

const GAP = 4
const HOVER_BRIDGE_DELAY = 100 // 指针离开触发器到进入气泡之间的宽限时间。
const TOOLTIP_HOVER_GROUP = 'tooltip'

/**
 * 对应原版 Astryx 的 `hooks/useTooltip`：悬停和焦点触发的文字提示。
 * 负责延迟显示、焦点处理、`aria-describedby` 关联和定位，`Tooltip` 组件内部也用它。
 *
 * ```ts
 * const { triggerRef, contentRef, contentStyle, contentProps } = useTooltip()
 * ```
 */
export function useTooltip(options: UseTooltipOptions = {}): UseTooltipReturn {
  return useTooltipInternal(options)
}

/** Tooltip 组件自己用的扩展点，不对外公开。 */
export interface TooltipInternals {
  /** 可能重复触发器名称的纯文字内容：一样时不给触发器加描述。 */
  repeatedText?: MaybeRefOrGetter<string | undefined>
}

/** `useTooltip` 加上 Tooltip 组件自己的扩展点（见 `TooltipInternals`）。 */
export function useTooltipInternal(options: UseTooltipOptions, internals: TooltipInternals = {}): UseTooltipReturn {
  const triggerRef = shallowRef<HTMLElement | null>(null)
  const isControlled = computed(() => toValue(options.isOpen) !== undefined)
  let bound: HTMLElement | null = null
  const announce = useAnnounce()
  // 截断文字的提示在第一次交互时才挂载，这里拿到的是那次交互；提示就是锚点的文字，不挂成描述。
  const presentInterest = inject(tooltipPresentInterestKey, null)

  const layer = useLayer({
    mode: 'context',
    anchor: triggerRef,
    placement: () => toValue(options.placement) ?? 'above',
    alignment: () => toValue(options.alignment) ?? 'center',
    gap: GAP,
    keepAnchorClear: true,
    onShow: () => options.onShow?.(),
    onHide: () => options.onHide?.(),
  })

  const isOpen = computed(() => toValue(options.isOpen) ?? layer.isOpen.value)
  useTriggerDescription(triggerRef, layer.id, internals.repeatedText)

  const isEnabled = (): boolean => toValue(options.isEnabled) ?? true
  const focusTriggerMode = (): TooltipFocusTrigger => toValue(options.focusTrigger) ?? 'auto'
  const touchTriggerMode = (): TooltipTouchTrigger => toValue(options.touchTrigger) ?? 'auto'

  const hover = new HoverGestureRecognizer()

  function hoverIntent(): HoverIntent {
    const wait = toValue(options.hideDelay) ?? 0
    return {
      enterMs: toValue(options.delay) ?? 200,
      exitMs: wait > 0 ? wait : HOVER_BRIDGE_DELAY,
      group: TOOLTIP_HOVER_GROUP,
    }
  }

  // 非悬停计时器引发的开关（键盘聚焦、按压、Escape 等）同时结束这次悬停交接。
  function clearTimers(): void {
    hover.cancel()
    hover.closed()
  }

  // 应用调用 show() 后气泡被「保持」：悬停离开、触发器失焦都不关，
  // 直到 hide()、Escape、点击或滚动到外面，或焦点离开触发器和气泡。
  const isHeld = shallowRef(false)
  // 这次保持是不是在触发器被按住时开始的。这样的保持随按压结束：
  // 按压在触发器外结束、没有点击时，保持随之结束，交给悬停规则决定。
  let isHoldFromPress = false
  // show() 是否发生在这一轮任务里，用来识别「先于本 hook 的 pointerdown 监听」的调用。
  let isHoldInThisTask = false
  let isTriggerPressed = false
  let stopPressTracking: (() => void) | null = null
  let stopOutsideDismiss: (() => void) | null = null

  function isHeldOpen(): boolean {
    return isHeld.value && layer.isOpen.value && toValue(options.isOpen) !== false
  }

  function isInsideTooltip(node: Node | null): boolean {
    return node != null && (bound?.contains(node) === true || layer.contentRef.value?.contains(node) === true)
  }

  // 触屏：等按压成了轻点才开关，点开后在外面轻点或滚动时关。
  const touch = useTouchTriggerInternal({
    touchTrigger: touchTriggerMode,
    isEnabled,
    isControlled,
    isOpen,
    layerId: layer.id,
    triggerRef,
    show: showNow,
    hide: hideNow,
  }, { isTextEntryTapIgnored: true })
  const isTouchPointer = touch.isTouchPointer
  // 悬停从鼠标在触发器上第一次移动算起，触发器自己挪到不动的鼠标下面不算。
  const arrival = createHoverArrival({ isTouchPointer: () => isTouchPointer.value, onHover: scheduleShow })
  let detachArrival: (() => void) | null = null

  function showNow(): void {
    clearTimers()
    if (!isEnabled() || isControlled.value)
      return
    layer.show()
  }

  function hideNow(): void {
    clearTimers()
    if (isControlled.value)
      return
    layer.hide()
  }

  function scheduleShow(): void {
    if (!isEnabled() || toValue(options.isOpen) === false)
      return
    const joinsGroup = (): boolean => !isControlled.value && !isHeld.value
    const doc = bound?.ownerDocument ?? (typeof document !== 'undefined' ? document : null)
    if (doc == null)
      return
    hover.enter(doc, hoverIntent(), {
      canShow: () => isEnabled() && !isControlled.value,
      joinsGroup,
      isOpen: () => layer.isOpen.value,
      show: () => {
        if (!isEnabled() || isControlled.value)
          return
        layer.show()
      },
      hide: () => {
        if (joinsGroup() && !isControlled.value)
          layer.hide()
      },
    })
  }

  function scheduleHide(): void {
    if (toValue(options.isOpen) === true || isHeldOpen())
      return
    hover.leave(hoverIntent(), () => {
      if (!isControlled.value)
        layer.hide()
    })
  }

  function cancelHide(): void {
    hover.cancelExit()
  }

  function onMouseLeave(event: MouseEvent): void {
    arrival.reset()
    if (isTouchPointer.value)
      return
    // 快速从触发器移进气泡时，气泡的 mouseenter 可能先取消隐藏，
    // 随后触发器的 mouseleave 又排上一个。目的地已在气泡里时不再排队。
    const next = event.relatedTarget
    if (next instanceof Node && layer.contentRef.value?.contains(next))
      return
    scheduleHide()
  }

  function trackTriggerPress(): void {
    stopPressTracking?.()
    const trigger = bound
    if (trigger == null)
      return
    isTriggerPressed = true
    stopPressTracking = listenPressEnd((event) => {
      isTriggerPressed = false
      stopPressTracking = null
      if (event.type !== 'pointerup')
        return
      // 在触发器上结束的按压保留保持，就像点击一样。
      if (event.target instanceof Node && trigger.contains(event.target)) {
        isHoldFromPress = false
      }
      else if (isHoldFromPress && isHeld.value) {
        // 按压在触发器外结束、也没有点击：保持结束，悬停规则接手。
        // 落在气泡上就让气泡的鼠标事件管；落在别处，没人悬停了，排上隐藏。
        setHeld(false)
        if (!(event.target instanceof Node && isInsideTooltip(event.target)))
          scheduleHide()
      }
    })
  }

  function onPointerDown(event: PointerEvent): void {
    arrival.reset()
    trackTriggerPress()
    // 应用的 hide() 才关保持中的气泡：按压既不关它，也不等触摸的判断。
    if (isHeld.value) {
      if (isHoldInThisTask)
        isHoldFromPress = true
      return
    }
    if (touch.handlePointerDown(event)) {
      // 笔在感应范围内就开始了悬停的延时打开，落笔按触屏处理，先取消挂着的打开，
      // 否则提示会在按下期间打开，随后这一下轻点又把它关掉。
      hover.cancelEnter()
      return
    }
    if (isControlled.value)
      return
    hideNow()
  }

  const focusGate = createFocusGate(focusTriggerMode)

  // 受控且保持关闭（isOpen 为 false）时，本该打开提示的焦点只上报，由调用方决定。
  function onFocusArrive(trigger: HTMLElement | null, target: EventTarget | null, isTouch: boolean): void {
    if (!focusGate.arrive(trigger, target) || !isEnabled() || !opensOnFocus(target as HTMLElement, isTouch))
      return
    if (toValue(options.isOpen) === false)
      options.onShow?.()
    else
      showNow()
  }

  function onFocusIn(event: FocusEvent): void {
    onFocusArrive(bound, event.target, isTouchPointer.value)
  }

  function onFocusOut(event: FocusEvent): void {
    if (focusGate.leave(bound, event.target))
      scheduleHide()
  }

  // 焦点离开触发器和气泡就结束保持，不管 focusTrigger 是什么。
  // 焦点去了「没有元素」时由按压决定。
  function onHeldFocusOut(event: FocusEvent): void {
    if (!isHeldOpen())
      return
    const next = event.relatedTarget
    if (!(next instanceof Node) || isInsideTooltip(next))
      return
    releaseHold()
  }

  function armOutsideDismiss(): void {
    stopOutsideDismiss?.()
    if (typeof document === 'undefined')
      return
    // 点击或滚动发生在气泡和触发器之外，就结束保持并关闭气泡。
    stopOutsideDismiss = listenOutside((target) => {
      if (isHeldOpen() && !(target != null && isInsideTooltip(target)))
        releaseHold()
    })
  }

  function setHeld(next: boolean): void {
    isHeld.value = next
    if (!next) {
      stopOutsideDismiss?.()
      isHoldFromPress = false
    }
  }

  function dropHold(): void {
    if (isHeld.value)
      setHeld(false)
  }

  function releaseHold(): void {
    setHeld(false)
    if (toValue(options.isOpen) !== undefined) {
      options.onHide?.()
      return
    }
    hideNow()
  }

  function show(): void {
    // 固定已由悬停打开的气泡时保留其组成员身份：移到下一个气泡仍立即打开，且保留这个固定气泡。
    hover.cancel()
    if (!isEnabled())
      return
    setHeld(true)
    armOutsideDismiss()
    isHoldFromPress = isTriggerPressed
    isHoldInThisTask = true
    setTimeout(() => {
      isHoldInThisTask = false
    }, 0)
    if (isControlled.value) {
      options.onShow?.()
      return
    }
    layer.show()
  }

  function hide(): void {
    clearTimers()
    releaseHold()
  }

  // 只有保持才播报文字：预览本来就是触发器的描述。
  watch(() => isHeld.value && isOpen.value, (shown) => {
    if (!shown)
      return
    const text = layer.contentRef.value == null ? '' : renderedText(layer.contentRef.value)
    if (text !== '')
      announce(text)
  }, { flush: 'post' })

  // 整段生命周期都留在关闭栈里，并带上外层传下来的嵌套深度。
  useHoverLayerDismiss({
    isPresent: () => isOpen.value,
    getContainer: () => layer.contentRef.value,
    onDismiss() {
      clearTimers()
      dropHold()
      if (isControlled.value) {
        options.onHide?.()
        return
      }
      layer.hide()
    },
  })

  function bind(element: HTMLElement): void {
    if (bound === element)
      return
    unbind()
    bound = element
    trackInteractionModality()
    element.addEventListener('pointerenter', touch.handlePointerEnter as EventListener)
    element.addEventListener('mouseenter', arrival.onEnter)
    detachArrival = arrival.attach(element)
    element.addEventListener('mouseleave', onMouseLeave)
    element.addEventListener('pointerdown', onPointerDown as EventListener)
    element.addEventListener('focusout', onHeldFocusOut as EventListener)
    element.addEventListener('focusin', onFocusIn as EventListener)
    element.addEventListener('focusout', onFocusOut as EventListener)
    answerPresentInterest(presentInterest, element, {
      hover: scheduleShow,
      tap: (tapEvent) => {
        isTouchPointer.value = true
        touch.answerTap(tapEvent)
      },
      focus: focused => onFocusArrive(element, focused, false),
    })
  }

  function unbind(): void {
    if (bound == null)
      return
    bound.removeEventListener('pointerenter', touch.handlePointerEnter as EventListener)
    bound.removeEventListener('mouseenter', arrival.onEnter)
    detachArrival?.()
    detachArrival = null
    bound.removeEventListener('mouseleave', onMouseLeave)
    bound.removeEventListener('pointerdown', onPointerDown as EventListener)
    bound.removeEventListener('focusout', onHeldFocusOut as EventListener)
    stopPressTracking?.()
    bound.removeEventListener('focusin', onFocusIn as EventListener)
    bound.removeEventListener('focusout', onFocusOut as EventListener)
    bound = null
  }

  // 同步监听：组件在 onMounted / onUpdated 里写 ref，属性要立刻落到元素上。
  watch(triggerRef, (element) => {
    if (element == null)
      unbind()
    else
      bind(element)
  }, { flush: 'sync' })

  // 禁用时收起已打开的提示、丢掉排队的显示；重新启用时，焦点已在触发器里而且会打开提示的话就打开。
  watch(() => toValue(options.isEnabled), (enabled) => {
    if (enabled === false)
      hideNow()
    else if (bound != null && typeof document !== 'undefined' && bound.contains(document.activeElement))
      onFocusArrive(bound, document.activeElement, false)
  }, { flush: 'sync' })

  // 受控值落到内部状态上，只同步不生事件：这是使用方自己设的值，不该再回报给它。
  function syncControlled(open: boolean): void {
    layer.isOpen.value = open
  }

  watch(() => toValue(options.isOpen), (open) => {
    clearTimers()
    if (open === undefined)
      return
    // 使用方关闭气泡时保持随之结束。
    if (!open)
      dropHold()
    syncControlled(open)
  })

  onMounted(() => {
    if (isControlled.value) {
      if (toValue(options.isOpen) === true)
        syncControlled(true)
      return
    }
    if (options.isDefaultOpen === true)
      showNow()
  })

  onScopeDispose(() => {
    clearTimers()
    stopOutsideDismiss?.()
    unbind()
  })

  const contentProps = computed<Record<string, unknown>>(() => ({
    id: layer.id,
    role: 'tooltip',
    onMouseenter: cancelHide,
    onMouseleave: scheduleHide,
  }))
  const contentStyle = computed(() => ({
    ...layer.contentStyle.value,
    maxWidth: resolveTooltipMaxWidth(toValue(options.maxWidth)),
  }))

  return {
    isOpen,
    triggerRef,
    contentRef: layer.contentRef,
    id: layer.id,
    anchorId: layer.anchorId,
    describedBy: layer.id,
    contentStyle,
    resolvedPlacement: layer.resolvedPlacement,
    contentProps,
    show,
    hide,
  }
}
