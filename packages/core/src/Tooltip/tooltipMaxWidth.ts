import type { SizeValue } from '../Layout/size.js'

const DEFAULT_MAX_WIDTH = '300px'
/** 无正负号、无指数的数字加单位，例如 `24rem`；函数、百分比和关键字不匹配。 */
const PLAIN_LENGTH = /^(?:\d+(?:\.\d*)?|\.\d+)[a-z]+$/i

/** 把公开 maxWidth 解析成确定的内联宽度；非法值统一回到默认上限。 */
export function resolveTooltipMaxWidth(maxWidth: SizeValue | undefined): string {
  if (typeof maxWidth === 'number')
    return Number.isFinite(maxWidth) && maxWidth > 0 ? `${maxWidth}px` : DEFAULT_MAX_WIDTH
  if (typeof maxWidth !== 'string')
    return DEFAULT_MAX_WIDTH
  const value = maxWidth.trim()
  const number = Number.parseFloat(value)
  if (!PLAIN_LENGTH.test(value) || !Number.isFinite(number) || number <= 0)
    return DEFAULT_MAX_WIDTH
  // 形状正确后再让浏览器拒绝不认识的单位；服务端没有 CSS 解析器时只走到语法检查。
  const supported = typeof CSS === 'undefined' || typeof CSS.supports !== 'function' || CSS.supports('max-width', value)
  return supported ? value : DEFAULT_MAX_WIDTH
}
