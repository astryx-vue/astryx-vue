/**
 * @file textDirection.ts
 * @input 组件里装调用方文字的那段内容（字符串、数字，或别的节点）
 * @output textDirection：纯文字里一个从右往左的字母都没有时答 `'ltr'`，
 *   其余情况答 `undefined`，让文字沿用页面方向；isolateTextDirection：同一判断下
 *   给纯文字包上一对从左到右的隔离符
 * @position 内部工具，不从包里导出。Badge、Token、InputGroupText 把它放在
 *   装调用方文字的元素上，和 `unicode-bidi: isolate` 搭配使用；状态气泡（FieldInfoTip）
 *   只能交出字符串，用 isolateTextDirection
 */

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
