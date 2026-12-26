import type { ComponentPublicInstance } from 'vue'
import type { TooltipTriggerProps } from './useTooltipTypes.js'
import { listenPressEnd } from './documentListeners.js'

const NATIVE_BUTTON_SELECTOR = 'button,input:is([type=button],[type=submit],[type=reset],[type=image])'

/** Whether `element` already has native button semantics and keyboard activation. */
export function isNativeButton(element: HTMLElement): boolean {
  return element.matches(NATIVE_BUTTON_SELECTOR)
}

/**
 * The WAI-ARIA button pattern's keys on an element that is not a native button:
 * Enter clicks on keydown, Space on keyup. Neither scrolls the page.
 */
export function handleButtonKey(event: KeyboardEvent): void {
  const { key } = event
  if (key === ' ' || key === 'Enter') {
    event.preventDefault()
    if (event.type === (key === ' ' ? 'keyup' : 'keydown') && !event.repeat)
      (event.currentTarget as HTMLElement | null)?.click()
  }
}

/** Resolves a Vue template ref value (DOM element or component instance) to an HTMLElement. */
export function resolveTriggerElement(el: Element | ComponentPublicInstance | null): HTMLElement | null {
  const resolved = el != null && typeof el === 'object' && '$el' in el ? (el as ComponentPublicInstance).$el : el
  return resolved instanceof HTMLElement ? resolved : null
}

/** Builds the `triggerProps` bag returned by `useTooltip`. */
export function buildTooltipTriggerProps(options: {
  ref: (el: Element | ComponentPublicInstance | null) => void
  describedBy: string | undefined
  isToggle: boolean
  isExpanded: boolean
  isNotButton: boolean
  onClick: (event: MouseEvent) => void
}): TooltipTriggerProps {
  const propsBag: TooltipTriggerProps = {
    'ref': options.ref,
    'aria-describedby': options.describedBy,
  }
  if (options.isToggle) {
    propsBag['aria-expanded'] = options.isExpanded
    propsBag.onClick = options.onClick
    if (options.isNotButton) {
      propsBag.role = 'button'
      propsBag.tabindex = 0
      propsBag.onKeydown = handleButtonKey
      propsBag.onKeyup = handleButtonKey
    }
  }
  return propsBag
}

export interface TriggerPressTracker {
  isPressed: () => boolean
  track: (trigger: HTMLElement | null) => void
  stop: () => void
}

/** Tracks whether a press that began on the tooltip trigger is still down. */
export function createTriggerPressTracker(options: {
  onEndOnTrigger: () => void
  onEndOutsideTrigger: (target: EventTarget | null) => void
}): TriggerPressTracker {
  let pressed = false
  let stopListener: (() => void) | null = null

  const stop = (): void => {
    stopListener?.()
    stopListener = null
    pressed = false
  }

  return {
    isPressed: () => pressed,
    track(trigger: HTMLElement | null) {
      stopListener?.()
      stopListener = null
      if (trigger == null)
        return
      pressed = true
      stopListener = listenPressEnd((event) => {
        pressed = false
        stopListener = null
        if (event.type !== 'pointerup')
          return
        if (event.target instanceof Node && trigger.contains(event.target))
          options.onEndOnTrigger()
        else
          options.onEndOutsideTrigger(event.target)
      })
    },
    stop,
  }
}

/** Attaches tooltip trigger listeners and returns a cleanup function. */
export function bindTooltipTriggerListeners(
  element: HTMLElement,
  handlers: {
    onPointerEnter: (event: PointerEvent) => void
    onMouseEnter: (event: MouseEvent) => void
    onMouseLeave: (event: MouseEvent) => void
    onPointerDown: (event: PointerEvent) => void
    onHeldFocusOut: (event: FocusEvent) => void
    onFocusIn: (event: FocusEvent) => void
    onFocusOut: (event: FocusEvent) => void
    attachArrival: (element: HTMLElement) => (() => void) | null
    stopPressTracking: () => void
  },
): () => void {
  element.addEventListener('pointerenter', handlers.onPointerEnter as EventListener)
  element.addEventListener('mouseenter', handlers.onMouseEnter)
  const detachArrival = handlers.attachArrival(element)
  element.addEventListener('mouseleave', handlers.onMouseLeave)
  element.addEventListener('pointerdown', handlers.onPointerDown as EventListener)
  element.addEventListener('focusout', handlers.onHeldFocusOut as EventListener)
  element.addEventListener('focusin', handlers.onFocusIn as EventListener)
  element.addEventListener('focusout', handlers.onFocusOut as EventListener)
  return () => {
    element.removeEventListener('pointerenter', handlers.onPointerEnter as EventListener)
    element.removeEventListener('mouseenter', handlers.onMouseEnter)
    detachArrival?.()
    element.removeEventListener('mouseleave', handlers.onMouseLeave)
    element.removeEventListener('pointerdown', handlers.onPointerDown as EventListener)
    element.removeEventListener('focusout', handlers.onHeldFocusOut as EventListener)
    handlers.stopPressTracking()
    element.removeEventListener('focusin', handlers.onFocusIn as EventListener)
    element.removeEventListener('focusout', handlers.onFocusOut as EventListener)
  }
}
