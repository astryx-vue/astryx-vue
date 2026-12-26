const TEXT_INPUT_TYPES = new Set([
  'text',
  'search',
  'url',
  'tel',
  'email',
  'password',
  'number',
])

function getContentEditableRoot(el: HTMLElement): HTMLElement | null {
  if (el.isContentEditable)
    return el
  const candidate = el.closest('[contenteditable]')
  if (candidate instanceof HTMLElement && candidate.getAttribute('contenteditable') !== 'false')
    return candidate
  return null
}

/** 方向键是否应留给嵌在列表里的文本框/可编辑区处理。 */
export function shouldDeferToCaret(target: EventTarget | null, key: string): boolean {
  if (!(target instanceof HTMLElement))
    return false

  const editableRoot = getContentEditableRoot(target)
  if (editableRoot != null) {
    const selection = typeof window === 'undefined' ? null : window.getSelection()
    if (selection != null && selection.rangeCount > 0 && !selection.isCollapsed)
      return true
    return (editableRoot.textContent ?? '').length > 0
  }

  const isTextarea = target.tagName === 'TEXTAREA'
  const isTextInput = target.tagName === 'INPUT' && TEXT_INPUT_TYPES.has((target as HTMLInputElement).type)
  if (!isTextarea && !isTextInput)
    return false

  const input = target as HTMLInputElement | HTMLTextAreaElement
  const { selectionStart, selectionEnd, value } = input
  if (selectionStart !== selectionEnd)
    return true
  if (selectionStart == null)
    return true
  if (key === 'ArrowLeft' || key === 'ArrowUp' || key === 'Home')
    return selectionStart > 0
  if (key === 'ArrowRight' || key === 'ArrowDown' || key === 'End')
    return selectionStart < value.length
  return false
}
