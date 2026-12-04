/**
 * 代码打开的对话框浮层没拿到焦点时，播报它的名称（上游 usePopover 的打开播报）。
 *
 * 人点触发器打开的浮层，读屏跟着触发器的 `aria-expanded` 就知道它出现了；焦点进了
 * 浮层，读屏也会念它。代码打开、焦点又留在外面（`hasAutoFocus: false`，或者内容
 * 不收焦点）时，读屏用户不知道多了一个浮层，这里按 polite 念一遍 `dialogLabel`。
 *
 * 打开算人的：正在处理触发器上的点击或按键，或指针停在触发器上。焦点在初始聚焦那一帧
 * 之后再读一帧。
 */
import type { Ref } from 'vue'
import type { PopoverRole } from './types.js'
import { onScopeDispose, watch } from 'vue'
import { useAnnounce } from '../composables/useAnnounce.js'

export interface PopoverOpenAnnouncementOptions {
  isOpen: Ref<boolean>
  surface: () => HTMLElement | null
  trigger: () => HTMLElement | null
  label: () => string | undefined
  role: () => PopoverRole
}

export interface PopoverOpenAnnouncement {
  /** 触发器上的点击或按键正在打开浮层：这次打开是人的。 */
  markTriggerInput: () => void
}

export function usePopoverOpenAnnouncement(options: PopoverOpenAnnouncementOptions): PopoverOpenAnnouncement {
  const announce = useAnnounce()
  let isTriggerInput = false
  let cancel: (() => void) | null = null

  function stop(): void {
    cancel?.()
    cancel = null
  }

  watch(options.isOpen, (open) => {
    stop()
    const fromTrigger = isTriggerInput || options.trigger()?.matches(':hover') === true
    isTriggerInput = false
    if (!open || fromTrigger || options.role() !== 'dialog' || options.label() == null)
      return
    const view = options.surface()?.ownerDocument.defaultView ?? (typeof window === 'undefined' ? null : window)
    if (view == null || typeof view.requestAnimationFrame !== 'function')
      return
    let frame = view.requestAnimationFrame(() => {
      frame = view.requestAnimationFrame(() => {
        cancel = null
        const surface = options.surface()
        const name = options.label()
        const active = surface?.ownerDocument.activeElement
        if (name != null && surface != null && !(active != null && surface.contains(active)))
          announce(name, 'polite')
      })
    })
    cancel = () => view.cancelAnimationFrame(frame)
  }, { flush: 'sync' })

  onScopeDispose(stop)

  return {
    markTriggerInput: () => {
      isTriggerInput = true
    },
  }
}
