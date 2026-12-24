import type { ComputedRef, CSSProperties, MaybeRefOrGetter, Ref } from 'vue'
import type { LayerPlacement } from '../layer/position.js'
import type { HoverCardAlignment, HoverCardFocusTrigger, HoverCardPlacement, HoverCardTouchTrigger } from './types.js'
import { computed, onMounted, onScopeDispose, shallowRef, toValue, watch } from 'vue'
import { useTouchTriggerInternal } from '../composables/internal/useTouchTriggerInternal.js'
import { useLayer } from '../composables/useLayer.js'
import { useHoverLayerDismiss } from '../layer/useHoverLayerDismiss.js'
import { createFocusGate } from '../Tooltip/tooltipFocusRules.js'
import { isDocument, isShadowRoot } from '../utils/nodeType.js'
import { supportsAriaExpanded } from './hoverCardTrigger.js'
import { useHoverCardTriggerBinding } from './hoverCardTriggerBinding.js'

export interface UseHoverCardOptions {
  /**
   * 相对触发元素的方位。
   * @default 'above'
   */
  placement?: MaybeRefOrGetter<HoverCardPlacement>
  /**
   * 沿方位轴的对齐方式。
   * @default 'center'
   */
  alignment?: MaybeRefOrGetter<HoverCardAlignment>
  /**
   * 悬停多久才显示，单位毫秒。
   * @default 300
   */
  delay?: MaybeRefOrGetter<number>
  /**
   * 指针或焦点离开后多久隐藏，单位毫秒。指针可以借这段时间移进卡片。
   * @default 200
   */
  hideDelay?: MaybeRefOrGetter<number>
  /**
   * 焦点是否打开卡片。
   * @default 'auto'
   */
  focusTrigger?: MaybeRefOrGetter<HoverCardFocusTrigger>
  /**
   * 触摸轻点的行为。`auto` 在触发器自己有动作时不打开，`tap` 总是打开，`none` 从不打开。
   * @default 'auto'
   */
  touchTrigger?: MaybeRefOrGetter<HoverCardTouchTrigger>
  /**
   * 是否启用悬停与焦点触发。
   * @default true
   */
  isEnabled?: MaybeRefOrGetter<boolean>
  /**
   * 卡片的无障碍名称。给了就暴露成有名字的 `role="dialog"`，
   * 不给就退回 `role="group"`（组可以没有名字）。
   */
  label?: MaybeRefOrGetter<string | undefined>
  /**
   * 受控的打开状态。true 强制显示，false 强制隐藏，undefined 交给悬停/焦点管理。
   */
  isOpen?: MaybeRefOrGetter<boolean | undefined>
  /**
   * 挂载时是否显示。
   * @default false
   */
  isDefaultOpen?: boolean
  /** 卡片显示后调用。 */
  onShow?: () => void
  /** 卡片隐藏后调用。 */
  onHide?: () => void
}

export interface UseHoverCardReturn {
  /** 卡片当前是否显示。 */
  isOpen: Ref<boolean>
  /** 触发器元素。绑到触发元素上，hook 会自动挂事件和 aria 关系。 */
  triggerRef: Ref<HTMLElement | null>
  /** 卡片内容容器。 */
  contentRef: Ref<HTMLElement | null>
  /** 卡片的唯一 ID。 */
  id: string
  /** 锚点的 CSS 标识，用于高级定位场景。 */
  anchorId: string
  /** 要拼进触发器 `aria-describedby` 的 ID。hook 已经自动写好，手写 ARIA 时用得上。 */
  describedBy: string
  /** 卡片的内联定位样式。 */
  contentStyle: ComputedRef<CSSProperties>
  /** 实际生效的方位（空间不够时会翻转）。 */
  resolvedPlacement: ComputedRef<LayerPlacement>
  /** 卡片是否以有名字的对话形式暴露。 */
  isDialog: ComputedRef<boolean>
  /** 直接摊到卡片元素上的属性：ID、role、aria-label，以及保持显示的指针/焦点事件。 */
  contentProps: ComputedRef<Record<string, unknown>>
  /** 立刻显示卡片。 */
  show: () => void
  /** 立刻隐藏卡片。 */
  hide: () => void
}

function activeElementOf(node: Node | null | undefined): Element | null {
  const root = node?.getRootNode()
  return isShadowRoot(root) || isDocument(root) ? root.activeElement : null
}

function hasFocusIn(card: HTMLElement | null): boolean {
  const active = activeElementOf(card)
  return active != null && (card?.contains(active) ?? false)
}

function returnFocusToTrigger(trigger: HTMLElement | null, armGuard: () => void, clearGuard: () => void): void {
  if (trigger == null || activeElementOf(trigger) === trigger)
    return
  armGuard()
  trigger.focus()
  if (activeElementOf(trigger) !== trigger)
    clearGuard()
}

/**
 * 对应原版 Astryx 的 `hooks/useHoverCard`：悬停触发的浮层卡片。
 * 负责悬停意图与延迟、指针从触发器移进卡片的宽限、触摸轻点、`aria-describedby` /
 * `role="dialog"` 的关系和定位，`HoverCard` 组件内部也用它。
 *
 * ```ts
 * const { triggerRef, contentRef, contentStyle, contentProps } = useHoverCard()
 * ```
 */
export function useHoverCard(options: UseHoverCardOptions = {}): UseHoverCardReturn {
  const triggerRef = shallowRef<HTMLElement | null>(null)
  const isControlled = computed(() => toValue(options.isOpen) !== undefined)
  const isDialog = computed(() => {
    const label = toValue(options.label)
    return label != null && label !== ''
  })

  const GAP = 4
  const layer = useLayer({
    mode: 'context',
    anchor: triggerRef,
    placement: () => toValue(options.placement) ?? 'above',
    alignment: () => toValue(options.alignment) ?? 'center',
    gap: GAP,
    onShow: () => options.onShow?.(),
    onHide: () => options.onHide?.(),
  })

  const isOpen = layer.isOpen

  function isEnabled(): boolean {
    return toValue(options.isEnabled) ?? true
  }

  let isHoveringContent = false
  let isEscapeDismissing = false
  let showTimer: ReturnType<typeof setTimeout> | undefined
  let hideTimer: ReturnType<typeof setTimeout> | undefined

  const hoverDismiss = useHoverLayerDismiss({
    isPresent: () => isOpen.value,
    getContainer: () => layer.contentRef.value,
    onDismiss: dismissFromEscape,
  })

  const touch = useTouchTriggerInternal({
    touchTrigger: () => toValue(options.touchTrigger) ?? 'auto',
    isEnabled,
    isControlled,
    isOpen,
    layerId: layer.id,
    triggerRef,
    show: showNow,
    hide: hideNow,
  }, {
    // 上面还有别的浮层时，这一下属于那一层，不要把卡片一起关掉。
    isOutsidePressIgnored: () => !hoverDismiss.isTop(),
  })

  function clearTimers(): void {
    clearTimeout(showTimer)
    clearTimeout(hideTimer)
    showTimer = undefined
    hideTimer = undefined
  }

  function showNow(): void {
    clearTimers()
    if (!isEnabled())
      return
    layer.show()
  }

  function hideNow(): void {
    clearTimers()
    isHoveringContent = false
    if (isControlled.value)
      return
    layer.hide()
  }

  function scheduleShow(): void {
    if (!isEnabled() || isControlled.value)
      return
    clearTimers()
    showTimer = setTimeout(() => {
      showTimer = undefined
      layer.show()
    }, toValue(options.delay) ?? 300)
  }

  function scheduleHide(): void {
    if (isControlled.value)
      return
    clearTimers()
    hideTimer = setTimeout(() => {
      hideTimer = undefined
      if (!isHoveringContent)
        layer.hide()
    }, toValue(options.hideDelay) ?? 200)
  }

  function onMouseEnter(): void {
    if (touch.isTouchPointer.value)
      return
    scheduleShow()
  }

  function onMouseLeave(): void {
    if (touch.isTouchPointer.value)
      return
    scheduleHide()
  }

  function onPointerDown(event: PointerEvent): void {
    // 笔在感应范围内就开始了悬停的延时打开，落笔时若还挂着，卡片会在按下期间打开，
    // 随后这一下轻点又把它关掉。落笔按触屏处理，先取消挂着的打开。
    if (touch.handlePointerDown(event))
      clearTimeout(showTimer)
  }

  const focusGate = createFocusGate(() => toValue(options.focusTrigger) ?? 'auto')

  function onFocusIn(event: FocusEvent): void {
    // 焦点到达时才判断这次算不算触发器的焦点：漫游 tabindex 的成员挂监听时可能是 -1，
    // 轮到它时已经是 Tab 停靠点了。
    if (!focusGate.arrive(triggerRef.value, event.target))
      return
    if (!isEnabled())
      return
    // 受控且为 false 时由调用方做主，任何焦点都不打开卡片。
    if (toValue(options.isOpen) === false)
      return
    // 轻点把焦点留在触发器上，关掉的对话框把焦点还回来时用户也可能正在用软键盘打字，
    // 这些都还是触屏场景，焦点不开卡片。
    if (touch.isTouchInteraction())
      return
    if (isEscapeDismissing) {
      isEscapeDismissing = false
      return
    }
    showNow()
  }

  function onFocusOut(event: FocusEvent): void {
    const related = event.relatedTarget as HTMLElement | null
    if (related && layer.contentRef.value?.contains(related))
      return
    if (!focusGate.leave(triggerRef.value, event.target))
      return
    scheduleHide()
  }

  function onContentMouseEnter(): void {
    if (touch.isTouchPointer.value)
      return
    isHoveringContent = true
    clearTimers()
  }

  function onContentMouseLeave(): void {
    if (touch.isTouchPointer.value)
      return
    isHoveringContent = false
    scheduleHide()
  }

  function onContentFocusOut(event: FocusEvent): void {
    const related = event.relatedTarget as HTMLElement | null
    if (related && layer.contentRef.value?.contains(related))
      return
    if (related && triggerRef.value?.contains(related))
      return
    scheduleHide()
  }

  function dismissFromEscape(): void {
    clearTimers()
    isHoveringContent = false
    if (isControlled.value)
      return options.onHide?.()
    const hadFocus = hasFocusIn(layer.contentRef.value)
    layer.hide()
    if (hadFocus) {
      returnFocusToTrigger(
        triggerRef.value,
        () => { isEscapeDismissing = true },
        () => { isEscapeDismissing = false },
      )
    }
  }

  function shouldListenFocus(): boolean {
    return (toValue(options.focusTrigger) ?? 'auto') !== 'never'
  }

  const { bind, unbind, applyTriggerAttributes } = useHoverCardTriggerBinding({
    triggerRef,
    isOpen,
    isDialog,
    layerId: layer.id,
    supportsExpanded: supportsAriaExpanded,
    shouldListenFocus,
    handlers: { onPointerEnter: touch.handlePointerEnter, onMouseEnter, onMouseLeave, onPointerDown, onFocusIn, onFocusOut },
  })

  // 同步监听：组件在 onMounted / onUpdated 里写 ref，属性要立刻落到元素上。
  watch(triggerRef, (element) => {
    if (element == null)
      unbind()
    else
      bind(element)
  }, { flush: 'sync' })

  watch(isOpen, (visible) => {
    applyTriggerAttributes()
    // 指针还停在卡片上时卡片被关掉，就不会再有 mouseleave：
    // 这里清掉悬停态，下一次打开才能照常按离开关闭。
    if (!visible)
      isHoveringContent = false
  }, { immediate: true })

  watch(() => toValue(options.isOpen), (open) => {
    clearTimers()
    if (open === undefined)
      return
    const wasOpen = layer.isOpen.value
    const hadFocus = !open && wasOpen && hasFocusIn(layer.contentRef.value)
    // 使用方自己设的受控值只是同步进来，不再回报给它。
    layer.isOpen.value = open
    if (hadFocus) {
      returnFocusToTrigger(
        triggerRef.value,
        () => { isEscapeDismissing = true },
        () => { isEscapeDismissing = false },
      )
    }
  })

  watch(() => toValue(options.isEnabled), (enabled) => {
    if (!enabled)
      hideNow()
  })

  onMounted(() => {
    if (isControlled.value) {
      if (toValue(options.isOpen) === true)
        layer.isOpen.value = true
      return
    }
    if (options.isDefaultOpen === true)
      showNow()
  })

  onScopeDispose(() => {
    clearTimers()
    unbind()
  })

  function show(): void {
    showNow()
  }

  function hide(): void {
    clearTimers()
    isHoveringContent = false
    layer.hide()
  }

  const contentProps = computed<Record<string, unknown>>(() => {
    const props: Record<string, unknown> = {
      id: layer.id,
      role: isDialog.value ? 'dialog' : 'group',
      onMouseenter: onContentMouseEnter,
      onMouseleave: onContentMouseLeave,
      onFocusout: onContentFocusOut,
    }
    if (isDialog.value)
      props['aria-label'] = toValue(options.label)
    return props
  })

  return {
    isOpen,
    triggerRef,
    contentRef: layer.contentRef,
    id: layer.id,
    anchorId: layer.anchorId,
    describedBy: layer.id,
    contentStyle: layer.contentStyle,
    resolvedPlacement: layer.resolvedPlacement,
    isDialog,
    contentProps,
    show,
    hide,
  }
}
