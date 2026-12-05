import { watchEffect } from 'vue'
import { PRESS_DELEGATE_ATTRIBUTE } from '../composables/internal/pressSurface.js'

/**
 * 转发点击的行写在被转发控件上的属性。控件就是行自己的动作，按它照样是按这一行，
 * 所以带上按压标记；行选中时写 `aria-current`（控件自己有标记就不动）。
 * 行可用时控件还带 `data-astryx-press-delegate`：指针按它，按压画在行上，控件自己不画，整行只画一次。
 * 清理时只撤掉行自己写的值。
 */
export function useDelegatedControl(options: {
  control: () => HTMLElement | null | undefined
  current: () => string | boolean | undefined
  pressAttributes: Record<string, string>
  delegatesPress: () => boolean
}): void {
  watchEffect((onCleanup) => {
    const control = options.control()
    if (control == null)
      return
    for (const [name, value] of Object.entries(options.pressAttributes))
      control.setAttribute(name, value)
    onCleanup(() => {
      for (const name of Object.keys(options.pressAttributes))
        control.removeAttribute(name)
    })
  })

  watchEffect((onCleanup) => {
    const control = options.control()
    if (control == null || !options.delegatesPress())
      return
    control.setAttribute(PRESS_DELEGATE_ATTRIBUTE, '')
    onCleanup(() => control.removeAttribute(PRESS_DELEGATE_ATTRIBUTE))
  })

  watchEffect((onCleanup) => {
    const control = options.control()
    const value = options.current()
    if (control == null || value === undefined || control.hasAttribute('aria-current'))
      return
    const written = String(value)
    control.setAttribute('aria-current', written)
    onCleanup(() => {
      if (control.getAttribute('aria-current') === written)
        control.removeAttribute('aria-current')
    })
  })
}
