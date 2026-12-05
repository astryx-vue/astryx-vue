import type { VNodeChild } from 'vue'
import type { TableColumn } from './types.js'
import { Comment, Fragment, isVNode, Text } from 'vue'
import { cutTextDirection } from '../utils/textDirection.js'

/** 另起一行或一个盒子的元素：它们的文字不和旁边的文字连在一起。行内元素和旁边的文字照渲染那样连着。 */
const BLOCK_ELEMENTS: ReadonlySet<string> = new Set([
  'address',
  'article',
  'aside',
  'blockquote',
  'br',
  'caption',
  'dd',
  'details',
  'dialog',
  'div',
  'dl',
  'dt',
  'fieldset',
  'figcaption',
  'figure',
  'footer',
  'form',
  'h1',
  'h2',
  'h3',
  'h4',
  'h5',
  'h6',
  'header',
  'hgroup',
  'hr',
  'li',
  'main',
  'nav',
  'ol',
  'p',
  'pre',
  'section',
  'summary',
  'table',
  'tbody',
  'td',
  'tfoot',
  'th',
  'thead',
  'tr',
  'ul',
])

interface TextPiece {
  readonly text: string
  /** 这段的开头或结尾是一个块：它的文字和前面或后面的文字隔开。 */
  readonly startsBlock: boolean
  readonly endsBlock: boolean
}

/** 行内元素从子节点继承的块边：第一段文字前有块就算以块开头，最后一段文字后有块就算以块结尾。 */
function edgesOf(pieces: readonly TextPiece[]): Pick<TextPiece, 'startsBlock' | 'endsBlock'> {
  const edge = (ordered: readonly TextPiece[], isStart: boolean): boolean => {
    for (const piece of ordered) {
      if (piece.text === '') {
        if (piece.startsBlock || piece.endsBlock)
          return true
        continue
      }
      return isStart ? piece.startsBlock : piece.endsBlock
    }
    return false
  }
  return { startsBlock: edge(pieces, true), endsBlock: edge([...pieces].reverse(), false) }
}

function piecesOf(node: unknown): TextPiece[] {
  if (node == null || typeof node === 'boolean')
    return []
  if (typeof node === 'string' || typeof node === 'number')
    return [{ text: String(node), startsBlock: false, endsBlock: false }]
  if (Array.isArray(node))
    return node.flatMap(piecesOf)
  if (!isVNode(node))
    return []
  if (node.type === Comment)
    return []
  const children = node.children
  const pieces = typeof children === 'string' ? piecesOf(children) : Array.isArray(children) ? piecesOf(children) : []
  if (node.type === Fragment || node.type === Text)
    return pieces
  // 组件要渲染后才知道内容和显示方式：读不到它的文字，按块算，和旁边隔开。
  if (typeof node.type !== 'string')
    return [{ text: '', startsBlock: true, endsBlock: true }]
  const text = joinPieces(pieces)
  if (BLOCK_ELEMENTS.has(node.type))
    return [{ text, startsBlock: true, endsBlock: true }]
  return [{ text, ...edgesOf(pieces) }]
}

function joinPieces(pieces: readonly TextPiece[]): string {
  let text = ''
  let isAfterBlock = false
  for (const piece of pieces) {
    if (piece.text === '') {
      isAfterBlock ||= piece.startsBlock || piece.endsBlock
      continue
    }
    const needsSpace = text !== ''
      && (piece.startsBlock || isAfterBlock)
      && !/\s$/.test(text)
      && !/^\s/.test(piece.text)
    text += (needsSpace ? ' ' : '') + piece.text
    isAfterBlock = piece.endsBlock
  }
  return text
}

/**
 * 渲染结果里能直接读到的文字，照页面上的样子连：行内元素和旁边的文字连在一起
 * （`un<b>like</b>ly` 读作 "unlikely"），块级元素、`<br>` 和组件和旁边隔一个空格，
 * 行内元素包着块时也一样。组件节点要渲染后才知道内容，读不到它的文字。
 */
export function vnodeText(node: VNodeChild): string {
  return joinPieces(piecesOf(node))
}

/**
 * 列头的可见文字，拼无障碍名称用。函数式列头读它渲染出的文字；读不到文字时才退回列 key。
 */
export function columnHeaderText(column: TableColumn): string {
  const header = column.header
  const text = typeof header === 'function' ? vnodeText(header()) : header ?? ''
  const trimmed = text.replace(/\s+/g, ' ').trim()
  return trimmed === '' ? column.key : trimmed
}

/**
 * 截短的纯文字列标题自己的方向：只有一种文字时取那种文字的方向，省略号截在结尾，
 * 右到左页面上的拉丁标题、左到右页面上的希伯来文标题都保留开头。函数式列头和不截短的表格不设。
 */
export function columnHeaderCutDirection(column: TableColumn, textOverflow: string | undefined): 'ltr' | 'rtl' | undefined {
  if (textOverflow !== 'truncate' || typeof column.header === 'function')
    return undefined
  return cutTextDirection(columnHeaderText(column))
}
