import type { LabelMetrics } from './categoryLabelFit.js'

function cssPixels(value: string): number {
  return value.endsWith('px') ? Number.parseFloat(value) : Number.NaN
}

/** 读取探针元素解析后的标签字体尺寸、行高与间距；尚未就绪时返回 `undefined`。 */
export function readLabelMetrics(probe: Element): LabelMetrics | undefined {
  const gapAndLeading = probe.children[0]
  const size = probe.children[1]
  if (!gapAndLeading || !size)
    return undefined
  const box = getComputedStyle(gapAndLeading)
  const gap = cssPixels(box.width)
  const lineHeight = cssPixels(box.height)
  const fontSize = cssPixels(getComputedStyle(size).width)
  return Number.isFinite(gap) && fontSize > 0 && lineHeight > 0
    ? { gap, fontSize, lineHeight }
    : undefined
}

/** 判断两份标签度量是否完全一致。 */
export function sameLabelMetrics(a: LabelMetrics, b: LabelMetrics): boolean {
  return (
    a.gap === b.gap
    && a.fontSize === b.fontSize
    && a.lineHeight === b.lineHeight
  )
}
