export const FOCUSABLE_SELECTOR = [
  'a[href]',
  'area[href]',
  'button:not([disabled])',
  'input:not([disabled]):not([type="hidden"])',
  'select:not([disabled])',
  'textarea:not([disabled])',
  'iframe',
  '[contenteditable]:not([contenteditable="false"])',
  'audio[controls]',
  'video[controls]',
  '[tabindex]:not([tabindex="-1"])',
  // 展开摘要：浏览器把 <details> 的第一个 <summary> 放进 Tab 顺序。
  'details > summary:first-child',
].join(',')

/**
 * 浏览器的 Tab 顺序里有没有这个元素。负的 `tabindex` 会把任何元素移出 Tab 顺序，按钮和链接也一样：
 * 漫游焦点组里其余成员就是 `tabindex="-1"`。`FOCUSABLE_SELECTOR` 会留下这样的按钮和链接，
 * 走 Tab 落脚点的地方要再用这个筛一遍。
 */
export function isTabStop(element: Element): boolean {
  const value = element.getAttribute('tabindex')
  return value == null || !(Number.parseInt(value, 10) < 0)
}

export function getFocusables(container: HTMLElement): HTMLElement[] {
  return Array.from(container.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR))
    .filter(element => !element.hasAttribute('disabled'))
}

export function focusElement(element: HTMLElement): boolean {
  try {
    element.focus()
  }
  catch {
    return false
  }
  // 读元素自己的 document：iframe、画中画窗口里的元素，焦点记在那个窗口里。
  return element.ownerDocument.activeElement === element
}

export function isFocusable(element: HTMLElement): boolean {
  if (element.hasAttribute('tabindex'))
    return element.tabIndex >= 0
  if (['A', 'BUTTON', 'INPUT', 'SELECT', 'TEXTAREA'].includes(element.tagName))
    return !(element as HTMLButtonElement).disabled
  return element.isContentEditable
}
