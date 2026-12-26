/**
 * @file selectionToolbarHelpers.ts
 * @input Lexical 编辑器
 * @output 导出 SelectionToolbar 所需的选区事实读取、测量、锚框计算与状态追踪 composable
 * @position @astryx-vue/richtext 内部工具，供 RichTextEditorSelectionToolbar.vue 使用
 */

import type { TableSelection } from '@lexical/table'
import type { LexicalEditor } from 'lexical'
import type { ShallowRef } from 'vue'
import type { MarkerBox } from './caretLineMarker.js'
import type { InlineFormat } from './useToolbarState.js'
import { $isTableCellNode, $isTableSelection } from '@lexical/table'
import { mergeRegister } from '@lexical/utils'
import { $getSelection, $isRangeSelection } from 'lexical'
import { onBeforeUnmount, shallowRef } from 'vue'
import { $linkOf } from './linkEditing.js'
import { INLINE_FORMATS } from './useToolbarState.js'

export interface SelectionFacts {
  readonly key: string
  readonly isTable: boolean
  readonly isLink: boolean
  readonly formats: ReadonlySet<InlineFormat>
}

export interface SelectionFactsState {
  readonly facts: ShallowRef<SelectionFacts | null>
  readonly isEditable: ShallowRef<boolean>
}

function $tableFormatsOf(selection: TableSelection): Set<InlineFormat> {
  return new Set(INLINE_FORMATS.filter(format => selection.hasFormat(format)))
}

function $inlineFormatsOf(selection: { hasFormat: (format: InlineFormat) => boolean }): Set<InlineFormat> {
  return new Set(INLINE_FORMATS.filter(format => selection.hasFormat(format)))
}

export function $readSelectionFacts(): SelectionFacts | null {
  const selection = $getSelection()
  if ($isTableSelection(selection)) {
    if (!selection.getNodes().some($isTableCellNode))
      return null
    return {
      key: `table:${selection.tableKey}:${selection.anchor.key}:${selection.focus.key}`,
      isTable: true,
      isLink: false,
      formats: $tableFormatsOf(selection),
    }
  }
  if (
    !$isRangeSelection(selection)
    || selection.isCollapsed()
    || selection.getTextContent().trim() === ''
  ) {
    return null
  }
  const { anchor, focus } = selection
  return {
    key: `${anchor.key}:${anchor.offset}:${focus.key}:${focus.offset}`,
    isTable: false,
    isLink: $linkOf(anchor.getNode()) != null,
    formats: $inlineFormatsOf(selection),
  }
}

export function sameSelectionFacts(a: SelectionFacts | null, b: SelectionFacts | null): boolean {
  if (a == null || b == null)
    return a === b
  return (
    a.key === b.key
    && a.isTable === b.isTable
    && a.isLink === b.isLink
    && a.formats.size === b.formats.size
    && [...a.formats].every(format => b.formats.has(format))
  )
}

function isBackward(selection: Selection): boolean {
  const { anchorNode, anchorOffset, focusNode, focusOffset } = selection
  if (anchorNode == null || focusNode == null)
    return false
  if (anchorNode === focusNode)
    return focusOffset < anchorOffset
  return (anchorNode.compareDocumentPosition(focusNode) & Node.DOCUMENT_POSITION_PRECEDING) !== 0
}

function focusRect(selection: Selection, rects: readonly DOMRect[], backward: boolean): DOMRect {
  const { focusNode, focusOffset } = selection
  if (focusNode != null) {
    const probe = focusNode.ownerDocument?.createRange()
    try {
      probe?.setStart(focusNode, focusOffset)
      probe?.collapse(true)
      const caret = Array.from(probe?.getClientRects() ?? []).find(rect => rect.height > 0)
      if (caret != null)
        return caret
    }
    catch {
      // 编辑器刚移动过焦点，退回到行框端点。
    }
  }
  return backward ? rects[0]! : rects[rects.length - 1]!
}

export function measureSelection(
  editor: LexicalEditor,
  root: HTMLElement,
  facts: SelectionFacts,
): { rects: DOMRect[], focus: DOMRect, isBackward: boolean } | null {
  if (facts.isTable) {
    const cells = editor.getEditorState().read(() => {
      const selection = $getSelection()
      return $isTableSelection(selection)
        ? selection.getNodes().filter($isTableCellNode).map(cell => cell.getKey())
        : []
    })
    const rects = cells
      .map(key => editor.getElementByKey(key)?.getBoundingClientRect())
      .filter((rect): rect is DOMRect => rect != null)
    if (rects.length === 0)
      return null
    return { rects, focus: rects[rects.length - 1]!, isBackward: false }
  }
  const selection = root.ownerDocument.getSelection()
  if (selection == null || selection.rangeCount === 0 || !root.contains(selection.anchorNode))
    return null
  const range = selection.getRangeAt(0)
  const drawn = Array.from(range.getClientRects()).filter(rect => rect.width > 0 || rect.height > 0)
  const rects = drawn.length > 0 ? drawn : [range.getBoundingClientRect()]
  const backward = isBackward(selection)
  return {
    rects,
    focus: focusRect(selection, rects, backward),
    isBackward: backward,
  }
}

/** 计算选区锚框与默认方位：多行正向选区放下方，其余放上方。 */
export function anchorBoxOf(measured: {
  rects: readonly DOMRect[]
  focus: DOMRect
  isBackward: boolean
}): { box: MarkerBox, placement: 'above' | 'below' } {
  const { rects, focus, isBackward: backward } = measured
  const top = Math.min(...rects.map(rect => rect.top))
  const bottom = Math.max(...rects.map(rect => rect.bottom))
  const isMultiline = bottom - top > focus.height * 1.5
  return {
    box: { top, bottom, left: focus.left },
    placement: isMultiline && !backward ? 'below' : 'above',
  }
}

export function useSelectionFacts(editor: LexicalEditor): SelectionFactsState {
  const facts = shallowRef<SelectionFacts | null>(null)
  const isEditable = shallowRef(editor.isEditable())
  let readFrom: unknown = null

  function sync(): void {
    const state = editor.getEditorState()
    const nextEditable = editor.isEditable()
    if (state === readFrom && nextEditable === isEditable.value)
      return
    readFrom = state
    const next = state.read($readSelectionFacts)
    if (!sameSelectionFacts(facts.value, next))
      facts.value = next
    if (nextEditable !== isEditable.value)
      isEditable.value = nextEditable
  }

  sync()
  const stop = mergeRegister(
    editor.registerUpdateListener(sync),
    editor.registerEditableListener(sync),
  )
  onBeforeUnmount(stop)

  return { facts, isEditable }
}
