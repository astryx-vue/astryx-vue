/**
 * @file linkPopoverHelpers.ts
 * @input Lexical 编辑器、链接节点键
 * @output 导出 LinkPopover 所需的测量、点击监听、状态追踪 composable 与图标路径常量
 * @position @astryx-vue/richtext 内部工具，供 RichTextEditorLinkPopoverPlugin.vue 使用
 */

import type { LexicalEditor, NodeKey } from 'lexical'
import type { ShallowRef } from 'vue'
import { mergeRegister } from '@lexical/utils'
import { $getNearestNodeFromDOMNode } from 'lexical'
import { onBeforeUnmount, shallowRef } from 'vue'
import { $caretLink, $linkOf, openLinkInNewTab } from './linkEditing.js'
import { isPrimaryModifier } from './linkShortcuts.js'

export interface LinkTarget {
  readonly key: NodeKey
  readonly url: string
}

/** 光标所在的链接，含每次重新进入时新建的 visit 令牌（供 Escape 抑制与编辑态绑定使用）。 */
export interface CaretLink extends LinkTarget {
  readonly visit: object
}

export interface CaretLinkFacts {
  readonly caret: ShallowRef<CaretLink | null>
  readonly isEditable: ShallowRef<boolean>
  readonly root: ShallowRef<HTMLElement | null>
}

/** 固定编辑铅笔图标路径（无共享图标名）。 */
export const EDIT_LINK_PATH = 'M4 20h4L19 9a2.83 2.83 0 0 0-4-4L4 16zM13.5 6.5l4 4'

/** 固定断链移除图标路径（与 LinkForm 保持一致）。 */
export const REMOVE_LINK_PATH = 'M18 13l2-2a5 5 0 0 0-7-7l-2 2M6 11l-2 2a5 5 0 0 0 7 7l2-2M8 2v3M2 8h3M16 22v-3M22 16h-3'

/** 找到包含光标的链接行框；找不到则返回最后一行。 */
export function caretLineOf(editor: LexicalEditor, key: NodeKey): DOMRect | null {
  const link = editor.getElementByKey(key)
  if (link == null)
    return null
  const rects = Array.from(link.getClientRects())
  if (rects.length === 0)
    rects.push(link.getBoundingClientRect())
  const last = rects[rects.length - 1] ?? null
  const selection = link.ownerDocument.getSelection()
  const range = selection != null && selection.rangeCount > 0 ? selection.getRangeAt(0) : null
  if (range == null || !link.contains(range.startContainer))
    return last
  const caret = range.getClientRects()[0] ?? range.getBoundingClientRect()
  return rects.find(rect => caret.top >= rect.top - 1 && caret.bottom <= rect.bottom + 1) ?? last
}

/** 若链接位于编辑区内的可横向滚动容器（如宽表格滚动区）中，返回该 `<a>` 元素。 */
export function scrolledLink(
  editor: LexicalEditor,
  key: NodeKey,
  root: HTMLElement,
): HTMLElement | null {
  const link = editor.getElementByKey(key)
  for (let node = link?.parentElement ?? null; node != null && node !== root; node = node.parentElement) {
    const { overflowX } = getComputedStyle(node)
    if (overflowX === 'auto' || overflowX === 'scroll')
      return link
  }
  return null
}

/** 计算浮层锚点：表格横滚容器内直接锚定 `<a>`，否则取光标所在行的起始边。 */
export function caretLineBox(
  editor: LexicalEditor,
  key: NodeKey,
): { top: number, bottom: number, left: number } | HTMLElement | null {
  const root = editor.getRootElement()
  if (root == null)
    return null
  const scrolled = scrolledLink(editor, key, root)
  if (scrolled != null)
    return scrolled
  const line = caretLineOf(editor, key)
  if (line == null)
    return null
  const isRtl = getComputedStyle(root).direction === 'rtl'
  return {
    top: line.top,
    bottom: line.bottom,
    left: isRtl ? line.right - 1 : line.left,
  }
}

/** 从编辑器状态读取光标处的有效链接。 */
export function readCaretLink(editor: LexicalEditor): LinkTarget | null {
  return editor.getEditorState().read(() => {
    const link = $caretLink()
    return link == null ? null : { key: link.getKey(), url: link.getURL() }
  })
}

/** 在可编辑状态下监听 Cmd/Ctrl+点击链接并在新标签页打开。 */
export function followLinkClicks(editor: LexicalEditor, root: HTMLElement): () => void {
  const follow = (event: MouseEvent): void => {
    if (!editor.isEditable() || !isPrimaryModifier(event))
      return
    const anchor = event.target instanceof Element ? event.target.closest('a[href]') : null
    if (anchor == null || !root.contains(anchor))
      return
    const url = editor.read(() => $linkOf($getNearestNodeFromDOMNode(anchor))?.getURL() ?? null)
    if (url != null) {
      event.preventDefault()
      openLinkInNewTab(url)
    }
  }
  root.addEventListener('click', follow)
  return () => root.removeEventListener('click', follow)
}

/** 仅在光标链接、其地址、可编辑态或根元素变化时更新 ref，避免在链接外输入引起无谓重渲染。 */
export function useCaretLinkFacts(editor: LexicalEditor): CaretLinkFacts {
  const caret = shallowRef<CaretLink | null>(null)
  const isEditable = shallowRef(editor.isEditable())
  const root = shallowRef<HTMLElement | null>(editor.getRootElement())
  let readFrom: unknown = null

  function sync(): void {
    const state = editor.getEditorState()
    const nextEditable = editor.isEditable()
    const nextRoot = editor.getRootElement()
    if (state === readFrom && nextEditable === isEditable.value && nextRoot === root.value)
      return
    readFrom = state
    const link = readCaretLink(editor)
    const previous = caret.value
    const nextCaret: CaretLink | null = link == null
      ? null
      : previous?.key !== link.key
        ? { ...link, visit: {} }
        : previous.url === link.url
          ? previous
          : { ...previous, url: link.url }
    if (nextCaret !== previous)
      caret.value = nextCaret
    if (nextEditable !== isEditable.value)
      isEditable.value = nextEditable
    if (nextRoot !== root.value)
      root.value = nextRoot
  }

  sync()
  const stop = mergeRegister(
    editor.registerUpdateListener(sync),
    editor.registerEditableListener(sync),
    editor.registerRootListener(sync),
  )
  onBeforeUnmount(stop)

  return { caret, isEditable, root }
}
