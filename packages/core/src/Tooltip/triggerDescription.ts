/**
 * 触发器的 `aria-describedby`：拼上气泡的 id，解绑时还原成原来的值。
 *
 * 气泡文字和触发器自己的名称一样时（截断文字的完整内容、只重复按钮名称的提示），
 * 它不加描述：读屏只念一遍。名称取 `aria-label`，否则取读屏会念的可见文字；
 * 名称来自 `aria-labelledby` 时不比较，照常描述。
 */
import type { MaybeRefOrGetter, Ref } from 'vue'
import { onScopeDispose, toValue, watch } from 'vue'
import { visibleText } from '../Text/cutText.js'

function nameOf(element: HTMLElement): string | null {
  if (element.hasAttribute('aria-labelledby'))
    return null
  const label = element.getAttribute('aria-label')
  if (label != null && label.trim() !== '')
    return label.trim()
  return visibleText(element)
}

/** 纯文字的提示内容和触发器的名称一样。 */
export function repeatsName(element: HTMLElement, text: string | undefined): boolean {
  const content = text?.trim() ?? ''
  return content !== '' && content === nameOf(element)
}

/**
 * 跟着 `trigger` 维护描述关系。`repeatedText` 是可能重复触发器名称的纯文字内容，
 * 不传就总是描述。
 */
export function useTriggerDescription(trigger: Ref<HTMLElement | null>, id: string, repeatedText?: MaybeRefOrGetter<string | undefined>): void {
  let described: { element: HTMLElement, before: string | null } | null = null

  function restore(): void {
    if (described == null)
      return
    const { element, before } = described
    if (before)
      element.setAttribute('aria-describedby', before)
    else
      element.removeAttribute('aria-describedby')
    described = null
  }

  watch(() => {
    const element = trigger.value
    return element != null && !repeatsName(element, toValue(repeatedText)) ? element : null
  }, (element) => {
    restore()
    if (element == null)
      return
    const before = element.getAttribute('aria-describedby')
    if (before != null && before.split(/\s+/).includes(id))
      return
    described = { element, before }
    element.setAttribute('aria-describedby', [before, id].filter(Boolean).join(' '))
  }, { immediate: true, flush: 'sync' })

  onScopeDispose(restore)
}
