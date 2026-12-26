import type { ScaleBand } from 'd3-scale'
import type { ChartScale } from './types.js'

/** 普通分类带两侧的默认留白比例（相对步长）。 */
export const CATEGORY_PADDING = 0.2
/** 同组柱子之间的缝隙比例（相对整组宽度）。 */
export const GROUP_GUTTER = 0.05
/** 悬停高亮带在柱带或柱组两侧向外延伸的像素距离。 */
export const TINT_PAD = 8

/**
 * 计算宽度为 `groupWidth` 的分组中第 `index`（共 `count`）根柱子的宽度和左偏移。
 * 柱间保留 `GROUP_GUTTER` 比例缝隙；组很窄且柱数多时宽度夹为 0，避免负宽镜像路径。
 */
export function barSlot(
  groupWidth: number,
  index: number,
  count: number,
): { width: number, start: number } {
  if (count <= 1)
    return { width: groupWidth, start: 0 }
  const gutter = groupWidth * GROUP_GUTTER
  const width = Math.max(0, (groupWidth - gutter * (count - 1)) / count)
  return { width, start: index * (width + gutter) }
}

/** 判断一个比例尺是不是 d3 的 band 比例尺（分类轴上每个类占一条「带」）。 */
export function isBandScale(scale: ChartScale): scale is ScaleBand<string> {
  return typeof scale === 'function' && 'bandwidth' in scale
}

/**
 * 返回升序数组 `sorted` 中相邻元素的最小正差值；不存在时返回 `null`。
 * 相等的相邻值会被跳过。
 */
export function smallestPositiveGap(sorted: readonly number[]): number | null {
  let gap = Number.POSITIVE_INFINITY
  for (let i = 1; i < sorted.length; i++) {
    const d = sorted[i]! - sorted[i - 1]!
    if (d > 0 && d < gap)
      gap = d
  }
  return Number.isFinite(gap) ? gap : null
}

/** 数字格式化和连续 x 定位共用的无数据判断。 */
export function isMissingValue(raw: unknown): boolean {
  return raw == null
    || typeof raw === 'boolean'
    || (typeof raw === 'string' && raw.trim() === '')
}

/**
 * 将连续 x 轴的原始值转换为数值。缺失值（null、undefined、布尔值、空白字符串）返回 NaN；
 * `Date` 与数字字符串沿用 `Number()` 转换规则。
 */
export function continuousXValue(raw: unknown): number {
  if (isMissingValue(raw))
    return Number.NaN
  return typeof raw === 'number' ? raw : Number(raw)
}

/**
 * 算出一条数据在 x 方向的像素位置。band 比例尺返回这条「带」的中心。
 *
 * 非 band 比例尺走数值路径：有限数字直接用，Date 和数字字符串也照 d3 的规则转换。
 * 空白字符串和布尔值先按无数据剔除，不会被 Number() 变成 0 或 1；其他转不成有限值的
 * 原始值也给 NaN，让标记跳过这个点，而不是画到某个错位置。
 */
export function xPixel(
  d: Record<string, unknown>,
  xKey: string,
  xScale: ChartScale,
): number {
  const raw = d[xKey]
  if (isBandScale(xScale))
    return (xScale(String(raw)) ?? 0) + xScale.bandwidth() / 2

  const value = continuousXValue(raw)
  return Number.isFinite(value) ? xScale(value) : Number.NaN
}

/**
 * 会写进 SVG 属性的数值先舍到固定位数，坐标默认 3 位小数，和 d3-shape 生成路径的默认精度一致。
 *
 * `Math.sin`、`Math.cos` 这类函数的结果由 JS 引擎自行近似，Node 和浏览器可能只差最后
 * 一位。原样写进属性的话，服务端渲染的 HTML 和客户端 hydration 算出的值对不上。
 * 0.001px 远小于屏幕能分辨的距离。
 */
export function roundForMarkup(value: number, digits = 3): number {
  const factor = 10 ** digits
  return Math.round(value * factor) / factor
}

/**
 * 在浏览器空闲时执行 `task`；环境缺少 `requestIdleCallback` 时退化为 0ms 定时器。
 * 返回用于取消尚未执行任务的清理函数。
 */
export function whenIdle(task: () => void): () => void {
  if (typeof window !== 'undefined' && typeof window.requestIdleCallback === 'function') {
    const handle = window.requestIdleCallback(task)
    return () => window.cancelIdleCallback(handle)
  }
  const handle = globalThis.setTimeout(task, 0)
  return () => globalThis.clearTimeout(handle)
}
