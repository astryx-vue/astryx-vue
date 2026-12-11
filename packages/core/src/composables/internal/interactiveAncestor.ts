/**
 * @file interactiveAncestor.ts
 * @input 按压落下的元素和它所在的可点容器
 * @output INTERACTIVE_SELECTORS，以及 labelledControl、innermostInteractive：
 *   按压归哪个自己接走按压的元素（控件、打开着的气泡、给表单控件命名的 label）
 * @position useClickableContainer、按压面（pressSurface.ts）和 List 的 Item 共用的「点到谁算谁」判断
 */

import { isLayerSurface } from '../../layer/layerSurfacePress.js'

export const INTERACTIVE_SELECTORS = [
  'button',
  'a',
  'input',
  'select',
  'textarea',
  'summary',
  '[contenteditable]:not([contenteditable="false"])',
  '[role="button"]',
  '[role="link"]',
  '[role="checkbox"]',
  '[role="radio"]',
  '[role="switch"]',
  '[role="tab"]',
  '[role="menuitem"]',
  '[role="menuitemcheckbox"]',
  '[role="menuitemradio"]',
  '[role="option"]',
  '[role="combobox"]',
  '[role="listbox"]',
  '[role="slider"]',
  '[role="spinbutton"]',
  '[data-pressable-container]',
].join(',')

const NON_INTERACTIVE_SELECTORS = '[aria-readonly="true"]'

/**
 * `element` 是给表单控件命名的 `<label>` 时返回那个控件。浏览器会把点在 label 上的点击转给它的控件。
 * label 可能在另一个窗口里（同源 iframe、画中画），所以按 `localName` 判断，不用本窗口的 HTMLLabelElement。
 */
export function labelledControl(element: Element): HTMLElement | null {
  return element.localName === 'label'
    ? ((element as HTMLLabelElement).control ?? null)
    : null
}

/**
 * 从 `element` 往上到 `root`（不含）为止，最里层自己接走按压的元素：可交互的控件、打开着的
 * Tooltip / HoverCard 气泡，或者给表单控件命名的 label。没有就是 `null`。
 */
export function innermostInteractive(element: Element, root: Element): Element | null {
  let current: Element | null = element
  const body = element.ownerDocument.body
  while (current != null && current !== root && current !== body) {
    if (current.matches(INTERACTIVE_SELECTORS) && !current.matches(NON_INTERACTIVE_SELECTORS))
      return current
    // 打开着的 Tooltip、HoverCard 里的按下属于气泡自己。
    if (isLayerSurface(current))
      return current
    // 点在表单控件的 label 上，浏览器会把点击送给那个控件，这次按压也归它。
    if (labelledControl(current) != null)
      return current
    current = current.parentElement
  }
  return null
}
