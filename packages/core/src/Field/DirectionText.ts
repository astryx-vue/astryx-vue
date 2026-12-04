import type { FunctionalComponent } from 'vue'
import { h } from 'vue'
import { CUT_TEXT_PAGE_ALIGN_CLASS, textDirection } from '../utils/textDirection.js'
import '../../styles/cut-text.css'

/**
 * @file DirectionText.ts
 * @input 一段调用方的纯文字
 * @output DirectionText：文字里没有右到左字母时套进一个 `dir="ltr"` 的 span，其余原样输出
 * @position Field 内部的小组件。字段标签、描述和状态文字用它：右到左页面上，
 *   `Prefix https://`、`+3` 这样的文字保持写下的顺序，不再显示成 `//:Prefix https`、`3+`；
 *   带右到左字母的文字沿用页面方向。span 带页面对齐类，所以标签的对齐、换行后的每一行
 *   和旁边的标记仍跟页面走。空文字不套。左到右页面上同样套 span，看起来没有变化。
 */
export const DirectionText: FunctionalComponent<{ text?: string | null }> = (props) => {
  const text = props.text ?? ''
  return text !== '' && textDirection(text) === 'ltr'
    ? h('span', { dir: 'ltr', class: CUT_TEXT_PAGE_ALIGN_CLASS }, text)
    : text
}
DirectionText.props = ['text']
DirectionText.displayName = 'AstryxDirectionText'
