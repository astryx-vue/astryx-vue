import { getLocaleDirection } from '../InternationalizationProvider/direction.js'
import { withholdCallerHandlers } from '../utils/disabledInteraction.js'

/**
 * 交给日期输入框的调用方属性。禁用的字段仍能聚焦，但除了聚焦和失焦不运行调用方的处理函数
 * （spec:AST-085 FR2）；忙碌时也不接点击。语言写出来的日期按这门语言的方向排，
 * 调用方给的 `dir` 优先，对齐仍跟页面（date-input.css）。
 */
export function dateFieldAttrs(
  forwarded: Record<string, unknown>,
  state: { isDisabled: boolean, isLocked: boolean, locale: string },
): Record<string, unknown> {
  const attrs = withholdCallerHandlers(forwarded, state.isDisabled)
  if (state.isLocked)
    delete attrs.onClick
  return { ...attrs, dir: attrs.dir ?? getLocaleDirection(state.locale) }
}
