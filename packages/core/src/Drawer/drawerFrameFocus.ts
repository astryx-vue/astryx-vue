/**
 * @file drawerFrameFocus.ts
 * @input 抽屉的对话框元素、它所在的文档，以及装着这个文档的各层页面
 * @output 藏起抽屉会不会让焦点无处可去（隔着装抽屉的 shadow root、沿着能读到的上层页面判断）；
 *   以及焦点此刻在抽屉所在 iframe 外面的哪个元素上
 * @position 只给 useDrawerPresence 用。抽屉退场结束、或打开着被卸载时，按它决定要不要把焦点还给打开者
 */

import { isFocusDetached } from '../composables/internal/focusReturn.js'
import { deepActiveElement } from '../utils/flatTree.js'
import { isElement, isShadowRoot } from '../utils/nodeType.js'

/**
 * 装着 `doc` 的 iframe 元素，由近到远一直到最顶层页面。
 * 跨源页面拿不到 iframe 元素，链条在它下面断开。
 */
export function framesHolding(doc: Document): Element[] {
  const frames: Element[] = []
  let frame = doc.defaultView?.frameElement ?? null
  while (frame != null) {
    frames.push(frame)
    frame = frame.ownerDocument.defaultView?.frameElement ?? null
  }
  return frames
}

/**
 * 跨源页面上方、和抽屉同源的一层页面：它的文档，以及通往抽屉那一侧的 iframe 窗口。
 * 跨源时 `parent` 仍然读得到，窗口对象也认得出是同一个。
 */
export interface AncestorAbove {
  readonly doc: Document
  readonly via: Window
}

/** 截断 `frames` 的那层跨源页面之上、抽屉页面能读到的各层同源页面，由近到远。链条到顶时为空。 */
export function ancestorsAbove(doc: Document, frames: ReadonlyArray<Element> = framesHolding(doc)): AncestorAbove[] {
  const ancestors: AncestorAbove[] = []
  let via: Window | null = frames.at(-1)?.ownerDocument.defaultView ?? doc.defaultView
  // 最顶层页面的 parent 就是它自己。
  while (via != null && via.parent !== via) {
    const parent: Window = via.parent
    try {
      ancestors.push({ doc: parent.document, via })
    }
    catch {
      // 跨源页面读 `document` 会抛错，它上面还可能有同源页面，继续往上走。
    }
    via = parent
  }
  return ancestors
}

/** `attachShadow` 接受的 HTML 元素名（自定义元素另算）。 */
const SHADOW_HOST_NAMES = new Set([
  'article',
  'aside',
  'blockquote',
  'body',
  'div',
  'footer',
  'h1',
  'h2',
  'h3',
  'h4',
  'h5',
  'h6',
  'header',
  'main',
  'nav',
  'p',
  'section',
  'span',
])

/** 带连字符、但 `attachShadow` 会拒绝的保留名。 */
const RESERVED_CUSTOM_NAMES = new Set([
  'annotation-xml',
  'color-profile',
  'font-face',
  'font-face-src',
  'font-face-uri',
  'font-face-format',
  'font-face-name',
  'missing-glyph',
])

/**
 * 元素可能挂着一个页面读不到的 closed shadow root 时为真。
 * 能排除的：非 HTML 命名空间、`attachShadow` 不接受的名字、保留名、注册时禁用了 shadow 的自定义元素，
 * 以及已经挂着 open shadow root 的元素（一个元素最多挂一个）。
 */
function canHoldShadowRoot(element: Element | null): boolean {
  if (element == null || element.namespaceURI !== 'http://www.w3.org/1999/xhtml' || element.shadowRoot != null)
    return false
  const name = element.localName
  if (SHADOW_HOST_NAMES.has(name))
    return true
  if (!name.includes('-') || RESERVED_CUSTOM_NAMES.has(name))
    return false
  const definition = element.ownerDocument.defaultView?.customElements?.get(name) as { disabledFeatures?: unknown } | undefined
  const disabled = definition?.disabledFeatures
  return !(Array.isArray(disabled) && disabled.includes('shadow'))
}

function isFrameOf(element: Element | null, view: Window): boolean {
  return element != null
    && (element.localName === 'iframe' || element.localName === 'frame')
    && (element as HTMLIFrameElement).contentWindow === view
}

/** `root` 或它里面的 open shadow root 装着 `view` 的 iframe 时为真。 */
function holdsFrameReadably(root: Document | ShadowRoot, view: Window): boolean {
  for (const frame of root.querySelectorAll('iframe, frame')) {
    if (isFrameOf(frame, view))
      return true
  }
  for (const element of root.querySelectorAll('*')) {
    if (element.shadowRoot != null && holdsFrameReadably(element.shadowRoot, view))
      return true
  }
  return false
}

/**
 * 这层页面的焦点哪儿都不在，或者在通往抽屉的那个 iframe 上（隔着 open shadow root 读）。
 * 页面把那个 iframe 藏在读不到的地方时，焦点落在可能挂着 closed shadow root 的元素上说不清，按「在链上」算。
 */
function isFocusInChainOrLost({ doc, via }: AncestorAbove): boolean {
  if (isFocusDetached(doc))
    return true
  const active = deepActiveElement(doc)
  return isFrameOf(active, via) || (canHoldShadowRoot(active) && !holdsFrameReadably(doc, via))
}

/** 焦点在 `doc` 里哪儿都不在，或者在 `surface` 里。 */
function isFocusLost(surface: Element): boolean {
  const doc = surface.ownerDocument
  return isFocusDetached(doc) || (doc.activeElement != null && surface.contains(doc.activeElement))
}

/** 焦点在 `element` 里或者哪儿都不在。文档只报 shadow 宿主，元素在 shadow root 里时也读那个 root 的焦点。 */
function isFocusInsideOrLost(element: Element): boolean {
  const root = element.getRootNode()
  return (isShadowRoot(root) && root.activeElement != null && element.contains(root.activeElement))
    || isFocusLost(element)
}

/**
 * 现在藏起 `surface` 会不会让焦点无处可去：焦点在它里面或者哪儿都不在（在装它的 root 里读），
 * 并且装着它所在 iframe 的每层页面，焦点也都在那个 iframe 上或者哪儿都不在。
 * 链条在跨源页面下面断开；再往上每层同源页面的焦点也得在通往它的 iframe 上或者哪儿都不在。
 * 被移除的 iframe 的文档没有窗口，所以卸载后的判断要传入移除前读好的 `frames` 和 `ancestors`。
 */
export function isFocusStrandedByHiding(
  surface: Element,
  frames: ReadonlyArray<Element> = framesHolding(surface.ownerDocument),
  ancestors: ReadonlyArray<AncestorAbove> = ancestorsAbove(surface.ownerDocument, frames),
): boolean {
  return isFocusInsideOrLost(surface) && frames.every(isFocusInsideOrLost) && ancestors.every(isFocusInChainOrLost)
}

type FocusTarget = HTMLElement | SVGElement

/**
 * 焦点此刻在抽屉所在 iframe 外面的哪个元素上：先读最近一层装着 iframe 的页面，再读链条断开处之上的同源页面。
 * 往下穿过 open shadow root 和同源 iframe；读不进 closed shadow root 或跨源 iframe 时给出宿主或 iframe 元素。
 * 每层的焦点都在 iframe 上、哪儿都不在、或说不清时为 null。
 * 关闭 iframe 里的模态对话框，浏览器会把焦点移给它的打开者，这个元素的焦点就被抢走了。
 */
export function focusedOutsideFrames(frames: ReadonlyArray<Element>, ancestors: ReadonlyArray<AncestorAbove> = []): FocusTarget | null {
  for (const frame of frames) {
    if (isFocusInsideOrLost(frame))
      continue
    return deepestFocused(frame.ownerDocument)
  }
  for (const ancestor of ancestors) {
    if (isFocusInChainOrLost(ancestor))
      continue
    return deepestFocused(ancestor.doc)
  }
  return null
}

/** `doc` 里拿着焦点的元素，往下读到页面读得到的最深处。 */
function deepestFocused(doc: Document): FocusTarget | null {
  let focused = doc.activeElement
  let inner = focusedInside(focused)
  while (inner != null) {
    focused = inner
    inner = focusedInside(focused)
  }
  return takesFocus(focused) ? focused : null
}

/** `element` 的 open shadow root 里、或它作为同源 iframe 的文档里拿着焦点的元素。 */
function focusedInside(element: Element | null): Element | null {
  if (element == null)
    return null
  if (element.shadowRoot != null)
    return element.shadowRoot.activeElement
  if (element.localName !== 'iframe' && element.localName !== 'frame')
    return null
  const doc = (element as HTMLIFrameElement).contentDocument
  const focused = doc?.activeElement ?? null
  return focused === doc?.body || focused === doc?.documentElement ? null : focused
}

function takesFocus(value: Element | null): value is FocusTarget {
  return isElement(value) && typeof (value as Partial<FocusTarget>).focus === 'function'
}
