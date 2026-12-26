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
/** tabindex 属性值（或缺失）是否让元素留在 Tab 顺序里；非数字按浏览器规则视为可停靠。 */
export function isTabStopValue(value: string | null): boolean {
  return value == null || !(Number.parseInt(value, 10) < 0)
}

export function isTabStop(element: Element): boolean {
  return isTabStopValue(element.getAttribute('tabindex'))
}

/**
 * 元素在 `container` 内（含自身）是否被 `display: none` 祖先藏起。
 * `parentOf` 默认沿 `parentNode` 向上走，需要穿过 shadow root 的调用方传入扁平树父节点函数。
 */
export function isInsideHiddenWrapper(
  element: HTMLElement,
  container: HTMLElement,
  parentOf: (node: Node) => Node | null = node => node.parentNode,
): boolean {
  const view = element.ownerDocument?.defaultView
  if (!view?.getComputedStyle)
    return false
  for (let node = parentOf(element); node != null; node = parentOf(node)) {
    if (node instanceof Element && view.getComputedStyle(node).display === 'none')
      return true
    if (node === container)
      break
  }
  return false
}

function isShownAsPopover(element: Element): boolean {
  try {
    return element.matches(':popover-open')
  }
  catch {
    return false
  }
}

/** 对话框在顶层里：打开了，或者作为 popover 显示着。 */
export function isDialogShown(dialog: HTMLDialogElement): boolean {
  return dialog.open || isShownAsPopover(dialog)
}

/** 关着但页面按普通流显示出来的对话框有盒子，里面的控件照样渲染、可聚焦。 */
function isDisplayedWhileClosed(dialog: HTMLDialogElement): boolean {
  return !isDialogShown(dialog) && dialog.getClientRects().length > 0
}

/** 引擎是否对 `doc` 做布局：根元素有盒子。 */
function hasLayout(doc: Document): boolean {
  return doc.documentElement.getClientRects().length > 0
}

function isInvisible(style: CSSStyleDeclaration | undefined): boolean {
  return style?.visibility === 'hidden' || style?.visibility === 'collapse'
}

/**
 * 没有 `checkVisibility()` 时，计算样式为 `display: none` 的祖先是否仍显示内容。
 * 真正做布局的引擎会根据 popover/dialog 的开合状态计算 `display`，此时 `display: none` 总是隐藏。
 * 无布局环境（如 jsdom）会对打开的 popover 和所有关着的 dialog 都算出 `display: none`，
 * 那里把 popover 视为显示，dialog 在打开或有盒子时视为显示。
 */
function isShownWithoutComputedDisplay(element: Element): boolean {
  if (hasLayout(element.ownerDocument))
    return false
  if (element.hasAttribute('popover'))
    return true
  if (element.tagName !== 'DIALOG')
    return false
  const dialog = element as HTMLDialogElement
  return isDialogShown(dialog) || isDisplayedWhileClosed(dialog)
}

/**
 * 元素此刻是否被渲染出来：排除自身或祖先的 `display: none`，以及自身的 `visibility: hidden` / `collapse`。
 * 有 `checkVisibility()` 时也再读一次自身 `visibility`，兼容忽略 `visibilityProperty` 的旧版 Chromium。
 * 无 `checkVisibility()` 时沿祖先链读取计算后的 `display`，而不是 `hidden` 属性，这样被作者样式重新显示的元素仍算数。
 */
export function isRendered(element: Element): boolean {
  const checkVisibility = (
    element as Element & {
      checkVisibility?: (options?: { visibilityProperty?: boolean }) => boolean
    }
  ).checkVisibility
  const view = element.ownerDocument.defaultView
  if (typeof checkVisibility === 'function') {
    return (
      checkVisibility.call(element, { visibilityProperty: true })
      && !isInvisible(view?.getComputedStyle(element))
    )
  }
  for (let current: Element | null = element; current != null; current = current.parentElement) {
    const style = view?.getComputedStyle(current)
    if (
      style?.display === 'none'
      && (current === element || !isShownWithoutComputedDisplay(current))
    ) {
      return false
    }
    // `visibility` 可继承，读元素自己的值即可覆盖祖先。
    if (current === element && isInvisible(style))
      return false
  }
  return true
}

const FIELDSET_DISABLEABLE_TAGS = new Set(['BUTTON', 'INPUT', 'SELECT', 'TEXTAREA'])

/**
 * 控件是否被祖先 `<fieldset disabled>` 禁用。
 * HTML 规范规定：`<fieldset>` 第一个直接子元素 `<legend>` 内的控件不受该 fieldset 的 disabled 影响。
 * 浏览器原生 `:disabled` 已覆盖此规则；这里补齐无完整 `:disabled` 实现的环境（如 happy-dom）。
 */
function isDisabledByFieldset(element: Element): boolean {
  if (!FIELDSET_DISABLEABLE_TAGS.has(element.tagName))
    return false
  for (let fieldset = element.parentElement?.closest('fieldset'); fieldset != null; fieldset = fieldset.parentElement?.closest('fieldset') ?? null) {
    if (!(fieldset as HTMLFieldSetElement).disabled)
      continue
    const firstLegend = Array.from(fieldset.children).find(child => child.tagName === 'LEGEND')
    if (firstLegend != null && firstLegend.contains(element))
      continue
    return true
  }
  return false
}

/**
 * 元素此刻是否可感知、可聚焦：排除 `inert`、`aria-hidden="true"` 子树、自身 `disabled` 或被 `<fieldset disabled>`
 * 禁用的控件，以及未被渲染的元素。
 */
export function isVisiblyFocusable(element: HTMLElement): boolean {
  if (element.hasAttribute('inert') || element.closest('[inert]') != null)
    return false
  if (element.closest('[aria-hidden="true"]') != null)
    return false
  if (element.hasAttribute('disabled') || element.matches(':disabled') || isDisabledByFieldset(element))
    return false
  return isRendered(element)
}

export function getFocusables(container: HTMLElement): HTMLElement[] {
  return Array.from(container.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR))
    .filter(isVisiblyFocusable)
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
