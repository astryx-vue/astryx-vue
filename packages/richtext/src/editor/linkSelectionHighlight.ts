/**
 * @file linkSelectionHighlight.ts
 * @input 当前 Lexical 编辑器与链接弹出层要链接的 RangeSelection
 * @output 在 URL 输入框持焦时用 CSS Custom Highlight API 高亮目标文本，返回清除函数
 * @position @astryx-vue/richtext 内部工具，仅由 ToolbarLinkPopover 调用
 */

import type { LexicalEditor, RangeSelection } from 'lexical'
import { $isLinkNode } from '@lexical/link'
import { createDOMRange } from '@lexical/selection'
import { $findMatchingParent } from '@lexical/utils'

/** 链接弹出层选区高亮的注册名。 */
export const LINK_SELECTION_HIGHLIGHT = 'astryx-richtext-link-selection'

/** 高亮规则 style 元素的 id，用来避免重复注入。 */
const RULE_ID = 'astryx-richtext-link-selection-rule'

function ensureRule(doc: Document): void {
  if (doc.getElementById(RULE_ID) != null)
    return
  const style = doc.createElement('style')
  style.id = RULE_ID
  style.textContent = `@layer astryx.reset, astryx.tokens, astryx.base, astryx.components, astryx.overrides;\n@layer astryx.base {\n[contenteditable='true'] *::highlight(${LINK_SELECTION_HIGHLIGHT}) { background-color: Highlight; color: HighlightText; }\n}`
  doc.head.append(style)
}

interface HighlightRegistryLike {
  set: (name: string, highlight: unknown) => void
  delete: (name: string) => void
}

interface HighlightViewLike {
  CSS?: { highlights?: HighlightRegistryLike }
  Highlight?: new (...ranges: Range[]) => unknown
}

function highlightsOf(view: Window | null): { registry: HighlightRegistryLike, HighlightCtor: new (...ranges: Range[]) => unknown } | null {
  if (view == null || !('CSS' in view) || !('Highlight' in view))
    return null
  const candidate = view as unknown as HighlightViewLike
  const registry = candidate.CSS?.highlights
  const HighlightCtor = candidate.Highlight
  if (registry == null || HighlightCtor == null)
    return null
  return { registry, HighlightCtor }
}

/** 选区触及的所有链接节点的 DOM 元素。 */
function $linkElements(
  editor: LexicalEditor,
  selection: RangeSelection,
): HTMLElement[] {
  const nodes = selection.isCollapsed()
    ? [selection.anchor.getNode()]
    : selection.getNodes()
  const elements: HTMLElement[] = []
  for (const node of nodes) {
    const link = $findMatchingParent(node, $isLinkNode)
    const element = link == null ? null : editor.getElementByKey(link.getKey())
    if (element != null && !elements.includes(element))
      elements.push(element)
  }
  return elements
}

/**
 * 计算弹出层应用地址时会覆盖的范围：包含选区本身以及它触及的每条完整链接。
 * 链接外的折叠光标不覆盖任何文本，返回 null。
 */
function $rangeToMark(
  editor: LexicalEditor,
  selection: RangeSelection,
): Range | null {
  const { anchor, focus } = selection
  const links = $linkElements(editor, selection)
  let range = selection.isCollapsed()
    ? null
    : createDOMRange(
        editor,
        anchor.getNode(),
        anchor.offset,
        focus.getNode(),
        focus.offset,
      )
  for (const element of links) {
    const linkRange = element.ownerDocument.createRange()
    linkRange.selectNodeContents(element)
    if (range == null) {
      range = linkRange
      continue
    }
    if (linkRange.compareBoundaryPoints(Range.START_TO_START, range) < 0)
      range.setStart(linkRange.startContainer, linkRange.startOffset)
    if (linkRange.compareBoundaryPoints(Range.END_TO_END, range) > 0)
      range.setEnd(linkRange.endContainer, linkRange.endOffset)
  }
  return range
}

/**
 * 用系统选区颜色高亮 `selection` 将要链接的文本，返回清除该高亮的函数。
 */
export function showLinkSelectionHighlight(
  editor: LexicalEditor,
  selection: RangeSelection,
): () => void {
  const nothingToStop = (): void => {}
  const root = editor.getRootElement()
  const view = root?.ownerDocument.defaultView ?? null
  const highlights = highlightsOf(view)
  if (root == null || view == null || highlights == null)
    return nothingToStop
  const range = editor.getEditorState().read(() => $rangeToMark(editor, selection))
  if (range == null || range.collapsed)
    return nothingToStop
  ensureRule(root.ownerDocument)
  const { registry, HighlightCtor } = highlights
  registry.set(LINK_SELECTION_HIGHLIGHT, new HighlightCtor(range))
  return () => {
    registry.delete(LINK_SELECTION_HIGHLIGHT)
  }
}
