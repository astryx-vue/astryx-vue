export type AxisEdge = 'top' | 'right' | 'bottom' | 'left'

/** 分类标签自身的书写方向；`undefined` 表示沿用页面方向。 */
export type CategoryLabelDirection = 'ltr' | 'rtl' | undefined

export interface LabelMetrics {
  readonly fontSize: number
  readonly lineHeight: number
  readonly gap: number
}

// 浏览器解析主题前的默认 supporting 字号、行高与 spacing-2 间距。
export const DEFAULT_LABEL_METRICS: LabelMetrics = {
  fontSize: 12,
  lineHeight: 20,
  gap: 8,
}

/** 估算单行字体上伸与下伸占据的行盒高度。 */
export function estimatedLineBox(fontSize: number): number {
  return fontSize * (4 / 3)
}

/** 刻度短线向外伸出的长度。 */
export const TICK_SIZE = 6
/** `maxLabelLines` 的默认值与非法值回退值。 */
export const DEFAULT_MAX_LABEL_LINES = 2
/** 水平截断标签在触发旋转前至少保留的内容字符数。 */
export const MINIMUM_KEEP = 4

export const LABEL_GAP = 8
export const EDGE_GAP = 2
export const FIRST_ANGLE = 45

export interface CategoryLabelInput {
  /** 应用 `truncate` 之前的完整刻度文字。 */
  readonly fullText: string
  /** 应用 `truncate` 之后的显示文字，规划器可能进一步缩短。 */
  readonly text: string
  /** `truncate` 是否已缩短文字并追加省略号。 */
  readonly truncated: boolean
  /** 刻度中心沿轴方向相对绘图区原点的偏移。 */
  readonly offset: number
}

export interface PlannedLabel {
  /** 在输入数组中的下标。 */
  readonly index: number
  /** 实际绘制的各行文字；不画任何字形时为空数组。 */
  readonly lines: readonly string[]
  /** 最宽绘制行的估算宽度。 */
  readonly width: number
  /** 最终绘制文字是否与 `fullText` 不同。 */
  readonly shortened: boolean
}

export interface CategoryLabelPlan {
  readonly labels: readonly PlannedLabel[]
  /** 旋转角度（度，非负）；水平标签为 0。 */
  readonly angle: number
  /** 标签沿垂直于轴边方向所需的总占位。 */
  readonly room: number
}

export interface CategoryLabelOptions {
  readonly edge: AxisEdge
  readonly labels: readonly CategoryLabelInput[]
  /** 绘图区沿该轴方向的长度。 */
  readonly length: number
  /** 轴起点到 SVG 边缘的间距。 */
  readonly insetStart: number
  /** 轴终点到 SVG 边缘的间距。 */
  readonly insetEnd: number
  /** 该边标签允许占用的最大空间。 */
  readonly roomCap: number
  /** 解析后的最大行数上限。 */
  readonly maxLines: number
  /** 显式指定的 `maxTicks`，未传时为 `undefined`。 */
  readonly maxTicks: number | undefined
  /** 当前 provider 的语言，用于词边界切分。 */
  readonly locale: string
  /** 当前主题解析后的刻度字体与间距度量。 */
  readonly metrics: LabelMetrics
}

/**
 * 最多保留 `cap` 个刻度：从第一个起每隔 `step` 个留一个，并保留最后一个刻度。
 * 当最后一个与前一个保留刻度间距不足 `step` 时，用最后一个顶替它。
 */
export function thinTicks<T>(ticks: readonly T[], cap: number): T[] {
  if (ticks.length <= cap)
    return [...ticks]
  if (cap < 2)
    return ticks.slice(0, Math.max(0, cap))
  const step = Math.ceil(ticks.length / cap)
  const last = ticks.length - 1
  const kept = ticks.filter((_, i) => i % step === 0 && last - i >= step)
  kept.push(ticks[last]!)
  return kept
}

/** 返回正整数行数上限，否则回退默认值。 */
export function resolveMaxLabelLines(value: number | undefined): number {
  return typeof value === 'number' && Number.isInteger(value) && value > 0
    ? value
    : DEFAULT_MAX_LABEL_LINES
}

/** 计算给定垂直空间能容纳的水平标签最大行数；连一行都放不下时返回 0。 */
export function linesInRoom(
  room: number,
  { gap, fontSize, lineHeight }: LabelMetrics,
): number {
  return Math.max(
    0,
    1 + Math.floor((room - gap - estimatedLineBox(fontSize)) / lineHeight),
  )
}

/** 计算相邻保留刻度之间的最小间距。 */
export function minimumSpacing(
  kept: readonly number[],
  labels: readonly CategoryLabelInput[],
): number {
  let spacing = Number.POSITIVE_INFINITY
  for (let k = 1; k < kept.length; k++)
    spacing = Math.min(spacing, labels[kept[k]!]!.offset - labels[kept[k - 1]!]!.offset)
  return spacing
}

/** 计算使相邻标签保持至少一行间距所需的旋转角度（45° 起步，最大 90°）。 */
export function rotationFor(spacing: number, lineBox: number): number {
  if (!(spacing < Number.POSITIVE_INFINITY))
    return FIRST_ANGLE
  if (spacing * Math.sin((FIRST_ANGLE * Math.PI) / 180) >= lineBox)
    return FIRST_ANGLE
  if (spacing < lineBox)
    return 90
  return (Math.asin(lineBox / spacing) * 180) / Math.PI
}

/** 返回 `thinTicks` 在步长 `step` 下保留的下标。 */
function stridedIndices(count: number, step: number): number[] {
  const last = count - 1
  const kept: number[] = []
  for (let i = 0; last - i >= step; i += step)
    kept.push(i)
  kept.push(last)
  return kept
}

/**
 * 找到小于总数的最大抽稀上限，使 `thinTicks` 保留的相邻标签间距至少为 `spacing`；
 * 没有任何上限满足时仅保留首个。每个步长只检测一次，总体近线性复杂度。
 */
export function thinToSpacing(
  labels: readonly CategoryLabelInput[],
  spacing: number,
): number[] {
  const count = labels.length
  if (count === 0)
    return []
  for (let cap = count - 1; cap >= 2;) {
    const step = Math.ceil(count / cap)
    const kept = stridedIndices(count, step)
    if (minimumSpacing(kept, labels) >= spacing)
      return kept
    // 跳过会产生相同步长的 cap，直接尝试下一个更大的步长。
    cap = Math.ceil(count / step) - 1
  }
  return [0]
}
