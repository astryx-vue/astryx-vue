/**
 * @file attachReorderableDom.ts
 * @output DOM helpers for `createReorderable().attach`: typing/disabled/shadow
 *   checks, accessible name calculation excluding handle subtrees, attribute
 *   backup/restore, visually-hidden instructions host, and locale resolution
 * @position Internal helper for reorderable/attachReorderable.ts
 */
import type { ListMessages } from '../locale/messages/list.js'
import { FOCUSABLE_SELECTOR } from '../layer/focus.js'
import { normalizeLocale } from '../locale/context.js'
import { listMessages } from '../locale/messages/list.js'

const NON_TYPING_INPUT_TYPES = new Set([
  'button',
  'checkbox',
  'color',
  'file',
  'hidden',
  'image',
  'radio',
  'range',
  'reset',
  'submit',
])

const VISUALLY_HIDDEN_CSS = [
  'position:absolute',
  'width:1px',
  'height:1px',
  'margin:-1px',
  'padding:0',
  'overflow:hidden',
  'clip:rect(0,0,0,0)',
  'white-space:nowrap',
  'border:0',
  'pointer-events:none',
  'user-select:none',
].join(';')

const NATIVE_BUTTON_TAGS = new Set(['BUTTON', 'A', 'SUMMARY'])

const WIRE_ATTRS = [
  'tabindex',
  'role',
  'aria-label',
  'aria-labelledby',
  'aria-describedby',
  'data-astryx-list-reorder',
  'data-astryx-reorder-mode',
] as const

export type SavedHandleAttrs = Map<string, string | null>

let hintSeq = 0

export function nextHintId(): string {
  hintSeq += 1
  return `astryx-reorder-hint-${hintSeq}`
}

export function isInShadowRoot(node: Node): boolean {
  const root = node.getRootNode()
  return root.nodeType === 11 // Node.DOCUMENT_FRAGMENT_NODE (ShadowRoot)
}

export function isHandleDisabled(handle: HTMLElement): boolean {
  if (handle.getAttribute('aria-disabled') === 'true')
    return true
  if (handle.hasAttribute('disabled'))
    return true
  if (handle.matches(':disabled'))
    return true
  return false
}

export function takesTyping(element: Element): boolean {
  const doc = element.ownerDocument
  if (doc.designMode === 'on')
    return true
  if (element.tagName === 'TEXTAREA' || element.tagName === 'SELECT')
    return true
  if (element.tagName === 'INPUT') {
    const type = (element.getAttribute('type') ?? 'text').toLowerCase()
    return !NON_TYPING_INPUT_TYPES.has(type)
  }
  const html = element as HTMLElement
  if (html.isContentEditable)
    return true
  const editable = element.getAttribute('contenteditable')
  return editable === '' || editable === 'true' || editable === 'plaintext-only'
}

export function isInteractiveDescendant(selfHandle: HTMLElement, target: EventTarget | null): boolean {
  if (!(target instanceof Element) || target === selfHandle)
    return false
  for (let node: Element | null = target; node != null && node !== selfHandle; node = node.parentElement) {
    if (takesTyping(node) || node.matches(FOCUSABLE_SELECTOR) || node.hasAttribute('tabindex'))
      return true
  }
  return false
}

export function messagesFor(container: HTMLElement): ListMessages {
  const langEl = container.closest('[lang]')
  const lang = langEl?.getAttribute('lang') ?? container.ownerDocument.documentElement.lang
  const normalized = normalizeLocale(lang)
  return listMessages[normalized === 'zh-CN' ? 'zh-CN' : 'en']
}

export function saveHandleAttrs(handle: HTMLElement): SavedHandleAttrs {
  const saved: SavedHandleAttrs = new Map()
  for (const attr of WIRE_ATTRS)
    saved.set(attr, handle.getAttribute(attr))
  return saved
}

export function restoreHandleAttrs(handle: HTMLElement, saved: SavedHandleAttrs): void {
  for (const [attr, value] of saved) {
    if (value == null)
      handle.removeAttribute(attr)
    else
      handle.setAttribute(attr, value)
  }
}

function normalizeLabel(text: string): string {
  return text.replace(/\s+/g, ' ').trim()
}

function readByIds(doc: Document, ids: string, exclude: HTMLElement | null): string {
  const parts: string[] = []
  for (const id of ids.trim().split(/\s+/)) {
    if (!id)
      continue
    const el = doc.getElementById(id)
    if (el == null || (exclude != null && exclude.contains(el)))
      continue
    const text = normalizeLabel(el.textContent ?? '')
    if (text)
      parts.push(text)
  }
  return parts.join(' ')
}

function readTextExcluding(node: Node, exclude: HTMLElement | null): string {
  if (exclude != null && node === exclude)
    return ''
  if (node.nodeType === 3) // Text
    return node.nodeValue ?? ''
  if (node.nodeType !== 1) // Element
    return ''
  const el = node as Element
  if (el.getAttribute('aria-hidden') === 'true')
    return ''
  let out = ''
  for (const child of el.childNodes)
    out += ` ${readTextExcluding(child, exclude)}`
  return out
}

/** Reads an item's accessible name without including a separate handle subtree or our rewritten self-handle label. */
export function readItemName(
  item: HTMLElement,
  handle: HTMLElement,
  savedSelfAttrs: SavedHandleAttrs | null,
  fallback: string,
): string {
  const doc = item.ownerDocument
  const isSelf = item === handle
  const labelledBy = isSelf ? savedSelfAttrs?.get('aria-labelledby') ?? null : item.getAttribute('aria-labelledby')
  if (labelledBy) {
    const text = readByIds(doc, labelledBy, isSelf ? null : handle)
    if (text)
      return text
  }
  const ariaLabel = isSelf ? savedSelfAttrs?.get('aria-label') ?? null : item.getAttribute('aria-label')
  if (ariaLabel != null) {
    const text = normalizeLabel(ariaLabel)
    if (text)
      return text
  }
  const text = normalizeLabel(readTextExcluding(item, isSelf ? null : handle))
  return text || fallback
}

export function needsButtonRole(handle: HTMLElement): boolean {
  return !NATIVE_BUTTON_TAGS.has(handle.tagName)
}

export function instructionsHostFor(container: HTMLElement): HTMLElement {
  const dialog = container.closest('dialog')
  if (dialog != null)
    return dialog
  const themeScope = container.closest<HTMLElement>('[data-astryx-theme]')
  if (themeScope != null)
    return themeScope
  return container.ownerDocument.body
}

export function createInstructions(container: HTMLElement, id: string, text: string): HTMLElement {
  const el = container.ownerDocument.createElement('div')
  el.id = id
  el.textContent = text
  el.style.cssText = VISUALLY_HIDDEN_CSS
  el.setAttribute('data-astryx-reorder-instructions', '')
  instructionsHostFor(container).appendChild(el)
  return el
}

export function appendDescribedBy(current: string | null, id: string): string {
  const tokens = (current ?? '').trim().split(/\s+/).filter(Boolean)
  if (!tokens.includes(id))
    tokens.push(id)
  return tokens.join(' ')
}
