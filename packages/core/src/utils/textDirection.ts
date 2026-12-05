/**
 * @file textDirection.ts
 * @input 组件里装调用方文字的那段内容（字符串、数字，或别的节点）
 * @output textDirection：纯文字里一个从右往左的字母都没有时答 `'ltr'`，
 *   其余情况答 `undefined`，让文字沿用页面方向；cutTextDirection：自己用省略号截短的标签
 *   该用的方向；plainSlotText：插槽内容全是纯文字时拼出的文字；isolateTextDirection：
 *   和 textDirection 同一判断下给纯文字包上一对从左到右的隔离符；cutTextAttrs：截短元素该带的
 *   `dir` 和对齐类；TEXT_ISOLATE_CLASS：列表里每一项自成一段的隔离类
 * @position 内部工具，不从包里导出。InputGroupText 把 textDirection 放在装调用方文字的
 *   元素上，和 `unicode-bidi: isolate` 搭配使用。Badge、Token、Button 这类自己截短标签的
 *   元素用 cutTextDirection，并在同一个元素上加 `CUT_TEXT_PAGE_ALIGN_CLASS`
 *   （styles/cut-text.css），保持页面的对齐。状态气泡（FieldInfoTip）只能交出字符串，
 *   用 isolateTextDirection
 */

import type { VNode } from 'vue'
import { Comment, Text } from 'vue'
import { unicodeRegExp } from './unicodeRegExp.js'

/**
 * Unicode 双向算法里的强右到左字符（Bidi_Class `R` 和 `AL`）。在用的文字按名字列出
 * （阿拉伯字母标记 U+061C 属于阿拉伯文），再加上右到左标记 U+200F；
 * 两段码位范围覆盖辅助平面里的古代右到左文字和 Adlam。
 */
const STRONG_RTL = unicodeRegExp('[\\p{Script=Arabic}\\p{Script=Hebrew}\\p{Script=Mandaic}\\p{Script=Nko}\\p{Script=Samaritan}\\p{Script=Syriac}\\p{Script=Thaana}\\u200F\\u{10800}-\\u{10FFF}\\u{1E800}-\\u{1EFFF}]')

/** 文字里有没有任何一个强右到左字符。 */
export function hasStrongRightToLeft(text: string): boolean {
  for (const character of text) {
    if (STRONG_RTL.test(character))
      return true
  }
  return false
}

/**
 * 右到左页面上，左到右文字里的弱字符和中性字符会被重排（`https://` 显示成 `//:https`，
 * `+3` 显示成 `3+`）。所以没有右到左字母的纯文字按左到右排；有的就沿用页面方向，
 * 这样以拉丁词开头的右到左标签仍然从右往左读。别的节点不管，由调用方在自己的内容上标方向。
 */
export function textDirection(content: unknown): 'ltr' | undefined {
  if (typeof content !== 'string' && typeof content !== 'number')
    return undefined
  return hasStrongRightToLeft(String(content)) ? undefined : 'ltr'
}

/** 从左到右隔离（LRI，U+2066）和弹出隔离（PDI，U+2069）。 */
const LEFT_TO_RIGHT_ISOLATE = '⁦'
const POP_DIRECTIONAL_ISOLATE = '⁩'

/**
 * 只能交出一段纯文字、没法给装文字的元素标 `dir` 的地方（例如一个只收字符串的气泡）用：
 * `textDirection` 答 `'ltr'` 的文字包进一对从左到右的隔离符，等同于套一层 `dir="ltr"` 的 span。
 * 只改文字的排列顺序，不改对齐。空字符串原样返回。
 */
export function isolateTextDirection(text: string): string {
  return text === '' || textDirection(text) !== 'ltr'
    ? text
    : `${LEFT_TO_RIGHT_ISOLATE}${text}${POP_DIRECTIONAL_ISOLATE}`
}

const LETTER = unicodeRegExp('\\p{Letter}')

/** 文字里有没有不是右到左的字母。数字和标点不算，所以 "דוח 2026" 仍算一种文字。 */
function hasStrongLeftToRight(text: string): boolean {
  for (const character of text) {
    if (LETTER.test(character) && !STRONG_RTL.test(character))
      return true
  }
  return false
}

/**
 * 自己用省略号截短的标签该用的方向。省略号截在哪一端由元素自己的方向决定：
 * 没有右到左字母的文字答 `'ltr'`，右到左页面上拉丁标签保留开头（"Mon…"）；
 * 字母全是右到左的文字答 `'rtl'`，左到右页面上希伯来文、阿拉伯文标签也保留开头。
 * 两种文字混排的标签和别的节点答 `undefined`，沿用页面方向。
 * 元素上同时加 `CUT_TEXT_PAGE_ALIGN_CLASS`，自己的方向只管文字顺序，对齐仍跟页面。
 */
export function cutTextDirection(content: unknown): 'ltr' | 'rtl' | undefined {
  if (typeof content !== 'string' && typeof content !== 'number')
    return undefined
  const text = String(content)
  if (!hasStrongRightToLeft(text))
    return 'ltr'
  return hasStrongLeftToRight(text) ? undefined : 'rtl'
}

/** 和 cutTextDirection 配套的类名：带 `dir` 的截短元素仍按父元素的方向对齐。 */
export const CUT_TEXT_PAGE_ALIGN_CLASS = 'astryx-cut-text-page-align'

/**
 * 自己用省略号截短文字的元素该带的属性：cutTextDirection 给出方向时带上 `dir` 和
 * `CUT_TEXT_PAGE_ALIGN_CLASS`，否则什么都不带，沿用页面方向。直接 `v-bind` 到截短的元素上。
 */
export function cutTextAttrs(content: unknown): { dir?: 'ltr' | 'rtl', class?: string } {
  const dir = cutTextDirection(content)
  return dir == null ? {} : { dir, class: CUT_TEXT_PAGE_ALIGN_CLASS }
}

/**
 * 让一段文字和旁边的文字隔开排的类（`unicode-bidi: isolate`，styles/cut-text.css）：
 * 一项里的中性字符（逗号、数字）不会并进相邻一项的方向。给混有两种方向的列表里的每一项用，
 * 再配上那一项自己的 `dir`。文字内容和可访问名称都不变，这一点双向控制字符做不到。
 */
export const TEXT_ISOLATE_CLASS = 'astryx-text-isolate'

/**
 * 插槽内容全是纯文字（模板里直接写的字）时拼出的文字，否则答 `undefined`。
 * 注释节点不算内容。给要按标签文字判断方向的组件用。
 */
export function plainSlotText(nodes: VNode[] | undefined): string | undefined {
  if (nodes == null)
    return undefined
  let text = ''
  for (const node of nodes) {
    if (node.type === Comment)
      continue
    if (node.type !== Text || typeof node.children !== 'string')
      return undefined
    text += node.children
  }
  return text
}
