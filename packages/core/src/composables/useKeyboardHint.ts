import type { Component, ComputedRef, MaybeRefOrGetter, Ref } from 'vue'
import { computed, defineComponent, h, onBeforeUnmount, ref, toValue, watch } from 'vue'
import { pushLayer } from '../layer/dismissStack.js'
import { sharedWeakSet } from '../utils/sharedRealm.js'
import KeyboardHintView from './KeyboardHint.vue'

export type KeyboardHintOrientation = 'horizontal' | 'vertical' | 'both'

export interface UseKeyboardHintOptions {
  /** 提示里画哪些方向键。支持 ref 或 getter 以随上下文切换。 */
  orientation?: MaybeRefOrGetter<KeyboardHintOrientation>
  /**
   * 出现之后多久自己消失，单位毫秒。不传就没有时限：提示停留到按下方向键、Escape 或焦点离开这一组。
   * 时限可能让人没读完就看不到了（WCAG 1.4.13），所以默认不设。
   */
  dismissAfterMs?: number
  /** 为 false 时这个实例不再提示。可以传 ref 或 getter：变成 false 时正开着的提示马上关掉。 */
  isEnabled?: MaybeRefOrGetter<boolean | undefined>
}

const ARROW_KEYS = new Set(['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'])

const claimedFocusEvents = sharedWeakSet<FocusEvent>(
  'hooks/keyboard-hint/claimed-focus',
  1,
)

export interface UseKeyboardHint {
  visible: Ref<boolean>
  anchor: Ref<HTMLElement | null>
  orientation: ComputedRef<KeyboardHintOrientation>
  onFocus: (event: FocusEvent) => void
  onBlur: (event: FocusEvent) => void
  onKeyDown: (event: KeyboardEvent) => void
  Hint: Component
}

/**
 * 一组方向键控件第一次被键盘点进来时，在当前项旁边短暂提示「用方向键移动」。
 * 提示显示期间登记在共用的关闭栈里，Escape 只关它，焦点不动。
 * 嵌套复合控件时由最内层已启用的 hint 认领同一次聚焦事件，外层不弹出或立即关闭；
 * 焦点从内层移出到外层自身控件时允许外层提示一次。
 * 按过方向键、Escape、焦点离开（或设了时限且超时）之后不再出现。
 */
export function useKeyboardHint(options: UseKeyboardHintOptions = {}): UseKeyboardHint {
  const visible = ref(false)
  const anchor = ref<HTMLElement | null>(null)
  const orientation = computed<KeyboardHintOrientation>(() => toValue(options.orientation) ?? 'horizontal')
  let dismissed = false
  let focusWasNested = false
  let timer: ReturnType<typeof setTimeout> | undefined

  function isDisabled(): boolean {
    return toValue(options.isEnabled) === false
  }

  function hide(): void {
    visible.value = false
    if (timer != null) {
      clearTimeout(timer)
      timer = undefined
    }
  }

  function dismiss(): void {
    dismissed = true
    hide()
  }

  function show(target: HTMLElement): void {
    if (dismissed || isDisabled())
      return
    anchor.value = target
    visible.value = true
    if (timer != null)
      clearTimeout(timer)
    timer = undefined
    if (options.dismissAfterMs != null) {
      timer = setTimeout(() => {
        dismiss()
      }, options.dismissAfterMs)
    }
  }

  // 只在提示显示、锚点已定时登记，层的身份就落在锚点所在的 document 里。
  const token = {}
  let unregister: (() => void) | null = null
  function release(): void {
    unregister?.()
    unregister = null
  }
  watch(visible, (shown) => {
    release()
    if (!shown)
      return
    unregister = pushLayer({
      token,
      getTrigger: () => anchor.value,
      dismissOnPointerOutside: false,
      dismissOnEscape: 'close',
      onDismiss() {
        dismiss()
      },
    })
  }, { flush: 'post' })

  // 控件变成禁用时焦点还留在它身上，没有 blur 来关提示，这里关掉。
  watch(isDisabled, (disabled) => {
    if (disabled && visible.value)
      hide()
  })

  function onFocus(event: FocusEvent): void {
    if (isDisabled())
      return
    const target = event.target
    const current = event.currentTarget
    if (!(target instanceof HTMLElement) || !(current instanceof HTMLElement))
      return
    if (!current.contains(target))
      return
    // 焦点在嵌套复合控件间冒泡：最内层已启用的 hint 认领这次事件，即使它已被关闭。
    const fromNestedGroup = focusWasNested
    focusWasNested = claimedFocusEvents.has(event)
    if (focusWasNested) {
      if (visible.value)
        dismiss()
      return
    }
    claimedFocusEvents.add(event)
    if (dismissed || !target.matches(':focus-visible'))
      return
    // 从内层复合控件移出到外层自身控件时允许显示一次；外层内部移动只更新锚点。
    if (!fromNestedGroup && event.relatedTarget instanceof Node && current.contains(event.relatedTarget)) {
      if (visible.value)
        anchor.value = target
      return
    }
    show(target)
  }

  function onBlur(event: FocusEvent): void {
    const current = event.currentTarget
    if (!(current instanceof HTMLElement))
      return
    if (event.relatedTarget instanceof Node && current.contains(event.relatedTarget))
      return
    // 焦点离开这一组也算这次提示用完了，不再为同一个实例重放。
    dismiss()
  }

  function onKeyDown(event: KeyboardEvent): void {
    if (!ARROW_KEYS.has(event.key))
      return
    dismiss()
  }

  onBeforeUnmount(() => {
    release()
    if (timer != null)
      clearTimeout(timer)
  })

  const Hint = defineComponent({
    name: 'AstryxKeyboardHint',
    setup() {
      return () => h(KeyboardHintView, {
        visible: visible.value,
        anchor: anchor.value,
        orientation: toValue(orientation),
      })
    },
  })

  return {
    visible,
    anchor,
    orientation,
    onFocus,
    onBlur,
    onKeyDown,
    Hint: Hint as Component,
  }
}
