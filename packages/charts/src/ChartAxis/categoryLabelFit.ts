import type {
  CategoryLabelDirection,
  CategoryLabelInput,
  CategoryLabelOptions,
  CategoryLabelPlan,
  PlannedLabel,
} from './categoryLabelTypes.js'
import type { LabelTarget } from './labelRoom.js'
import { characterCount } from '@astryx-vue/core'
import { cutTextDirection } from '@astryx-vue/core/internal/text-direction'
import { estimateTextWidth, fitText } from '../Chart/textFit.js'
import { breakUnits } from '../internal/wordSegments.js'
import {
  DESCENT,
  EDGE_GAP,
  FLAT_BASELINE,
  LABEL_FONT_SIZE,
  LABEL_GAP,
  LABEL_LINE_HEIGHT,
  LABEL_OFFSET,
  linesInRoom,
  MINIMUM_KEEP,
  minimumSpacing,
  rotationFor,
  thinTicks,
  thinToSpacing,
  TOP_BASELINE,
} from './categoryLabelTypes.js'

export {
  DEFAULT_MAX_LABEL_LINES,
  FLAT_BASELINE,
  LABEL_FONT_SIZE,
  LABEL_LINE_HEIGHT,
  LABEL_OFFSET,
  linesInRoom,
  MINIMUM_KEEP,
  resolveMaxLabelLines,
  rotationFor,
  thinTicks,
  thinToSpacing,
  TICK_SIZE,
  TOP_BASELINE,
} from './categoryLabelTypes.js'
export type {
  AxisEdge,
  CategoryLabelDirection,
  CategoryLabelInput,
  CategoryLabelOptions,
  CategoryLabelPlan,
  PlannedLabel,
} from './categoryLabelTypes.js'

function width(text: string): number {
  return estimateTextWidth(text, LABEL_FONT_SIZE)
}

/** 将文字缩短至 `length` 内，且不在追加的省略号前保留空白；连一个字符都放不下时返回 null。 */
function shorten(text: string, length: number): string | null {
  const fitted = fitText(text, length, LABEL_FONT_SIZE)
  if (!fitted)
    return null
  if (!fitted.isShortened)
    return fitted.text
  const kept = fitted.text.slice(0, -1).trimEnd()
  return kept === '' ? null : `${kept}\u2026`
}

function contentCount(label: CategoryLabelInput): number {
  const count = characterCount(label.text)
  return label.truncated ? Math.max(0, count - 1) : count
}

interface FittedLines {
  readonly lines: string[]
  readonly shortened: boolean
  readonly kept: number
}

function keptCount(lines: readonly string[], shortened: boolean): number {
  const count = lines.reduce((sum, line) => sum + characterCount(line), 0)
  return shortened && lines.length > 0 ? count - 1 : count
}

/** 按词切分片段将文字折进最多 `maxLines` 行、每行不超过 `lineWidth`；溢出则在末行补省略号截断。 */
function fitLines(
  text: string,
  lineWidth: number,
  maxLines: number,
  locale: string,
): FittedLines {
  if (text === '')
    return { lines: [], shortened: false, kept: 0 }
  const units = breakUnits(text, locale)
  const lines: string[] = []
  let line = ''
  for (let i = 0; i < units.length; i++) {
    const unit = units[i]!
    const candidate = line === ''
      ? unit.text
      : `${line}${unit.spaceBefore ? ' ' : ''}${unit.text}`
    if (width(candidate) <= lineWidth) {
      line = candidate
      continue
    }
    const isLastLine = lines.length === maxLines - 1
    if (line !== '' && !isLastLine) {
      lines.push(line)
      line = unit.text
      if (width(line) <= lineWidth)
        continue
    }
    // 当前行溢出：只缩短当前段，丢弃后续文字。
    const rest = line === unit.text ? line : candidate
    const fitted = shorten(rest, lineWidth)
    if (fitted)
      lines.push(fitted)
    return { lines, shortened: true, kept: keptCount(lines, true) }
  }
  lines.push(line)
  return { lines, shortened: false, kept: keptCount(lines, false) }
}

interface Slotted {
  readonly index: number
  readonly label: CategoryLabelInput
  readonly slot: number
}

function slots(
  kept: readonly number[],
  options: CategoryLabelOptions,
): Slotted[] {
  const { labels, length, insetStart, insetEnd } = options
  return kept.map((index, k) => {
    const label = labels[index]!
    const offset = label.offset
    const before = k > 0 ? offset - labels[kept[k - 1]!]!.offset : Number.POSITIVE_INFINITY
    const after = k < kept.length - 1 ? labels[kept[k + 1]!]!.offset - offset : Number.POSITIVE_INFINITY
    const toStart = 2 * (offset + insetStart - EDGE_GAP)
    const toEnd = 2 * (length - offset + insetEnd - EDGE_GAP)
    return {
      index,
      label,
      slot: Math.max(0, Math.min(before - LABEL_GAP, after - LABEL_GAP, toStart, toEnd)),
    }
  })
}

function planned(
  index: number,
  label: CategoryLabelInput,
  lines: readonly string[],
  fitShortened: boolean,
): PlannedLabel {
  return {
    index,
    lines,
    width: lines.reduce((max, line) => Math.max(max, width(line)), 0),
    shortened: label.fullText !== '' && (fitShortened || label.truncated || lines.length === 0),
  }
}

/** 顶/底边的水平布局尝试（单行 -> 折行 -> 保留足够字符的截断）；均不满足时返回 null。 */
function planFlat(
  kept: readonly number[],
  options: CategoryLabelOptions,
  allowShortening: 'none' | 'minimum' | 'any',
): PlannedLabel[] | null {
  const maxLines = Math.min(options.maxLines, linesInRoom(options.roomCap))
  if (maxLines < 1)
    return null
  const result: PlannedLabel[] = []
  for (const { index, label, slot } of slots(kept, options)) {
    const fitted = fitLines(label.text, slot, maxLines, options.locale)
    if (fitted.shortened) {
      if (allowShortening === 'none')
        return null
      if (allowShortening === 'minimum' && fitted.kept < Math.min(MINIMUM_KEEP, contentCount(label)))
        return null
    }
    result.push(planned(index, label, fitted.lines, fitted.shortened))
  }
  return result
}

function flatRoom(labels: readonly PlannedLabel[]): number {
  const lines = labels.reduce((max, label) => Math.max(max, label.lines.length), 1)
  return FLAT_BASELINE + (lines - 1) * LABEL_LINE_HEIGHT + DESCENT
}

function rotatedRoom(labelWidth: number, angle: number): number {
  const radians = (angle * Math.PI) / 180
  return (
    LABEL_OFFSET
    + labelWidth * Math.sin(radians)
    + LABEL_FONT_SIZE * Math.cos(radians)
    + EDGE_GAP * 2
  )
}

function rotatedPlanRoom(labels: readonly PlannedLabel[], angle: number): number {
  if (labels.every(label => label.lines.length === 0))
    return 0
  const widest = labels.reduce((max, label) => Math.max(max, label.width), 0)
  return rotatedRoom(widest, angle)
}

/** 顶/底边的倾斜布局：按空间上限与起点侧 SVG 边界预算缩短每个标签。 */
function planRotated(
  kept: readonly number[],
  options: CategoryLabelOptions,
  angle: number,
): PlannedLabel[] {
  const radians = (angle * Math.PI) / 180
  const sin = Math.sin(radians)
  const cos = Math.cos(radians)
  const roomBudget = (options.roomCap - LABEL_OFFSET - LABEL_FONT_SIZE * cos - EDGE_GAP * 2) / sin
  return kept.map((index) => {
    const label = options.labels[index]!
    const reach = label.offset + options.insetStart - EDGE_GAP
    const edgeBudget = cos < 1e-6
      ? Number.POSITIVE_INFINITY
      : (reach - (LABEL_FONT_SIZE / 2) * sin) / cos
    const budget = Math.min(roomBudget, edgeBudget)
    if (label.text === '')
      return planned(index, label, [], false)
    const fitted = budget > 0 ? shorten(label.text, budget) : null
    return planned(index, label, fitted ? [fitted] : [], fitted !== label.text)
  })
}

function keptByMaxTicks(count: number, maxTicks: number): number[] {
  const all = Array.from({ length: count }, (_, i) => i)
  return maxTicks && count > maxTicks ? thinTicks(all, maxTicks) : all
}

function planHorizontalEdge(options: CategoryLabelOptions): CategoryLabelPlan {
  const { labels, maxTicks } = options
  const forced = maxTicks != null
  let kept = forced ? keptByMaxTicks(labels.length, maxTicks) : labels.map((_, i) => i)
  for (const allow of ['none', 'minimum'] as const) {
    const flat = planFlat(kept, options, allow)
    if (flat)
      return { labels: flat, angle: 0, room: flatRoom(flat) }
  }
  const spacing = minimumSpacing(kept, labels)
  if (!forced && spacing < LABEL_LINE_HEIGHT) {
    kept = thinToSpacing(labels, LABEL_LINE_HEIGHT)
    const rotated = planRotated(kept, options, 90)
    return { labels: rotated, angle: 90, room: rotatedPlanRoom(rotated, 90) }
  }
  const angle = rotationFor(spacing)
  const rotated = planRotated(kept, options, angle)
  return { labels: rotated, angle, room: rotatedPlanRoom(rotated, angle) }
}

function planVerticalEdge(options: CategoryLabelOptions): CategoryLabelPlan {
  const { labels, maxTicks, roomCap } = options
  const forced = maxTicks != null
  let kept = forced ? keptByMaxTicks(labels.length, maxTicks) : labels.map((_, i) => i)
  if (!forced && minimumSpacing(kept, labels) < LABEL_LINE_HEIGHT)
    kept = thinToSpacing(labels, LABEL_LINE_HEIGHT)
  const lineWidth = roomCap - LABEL_OFFSET - EDGE_GAP
  const result = slots(kept, options).map(({ index, label, slot }) => {
    const bandLines = Math.floor((slot + LABEL_GAP) / LABEL_LINE_HEIGHT)
    if (label.text === '')
      return planned(index, label, [], false)
    if (bandLines < 1 || lineWidth <= 0)
      return planned(index, label, [], true)
    const fitted = fitLines(label.text, lineWidth, Math.min(options.maxLines, bandLines), options.locale)
    return planned(index, label, fitted.lines, fitted.shortened)
  })
  const widest = result.reduce((max, label) => Math.max(max, label.width), 0)
  const room = widest > 0 ? LABEL_OFFSET + widest + EDGE_GAP : 0
  return { labels: result, angle: 0, room }
}

/**
 * 确定性规划分类轴标签：
 * 顶/底边依次尝试单行、按词折行、保留最少字符的截断、旋转与抽稀垂直；
 * 左/右边始终保持水平，依次尝试单行、折行、截断与抽稀。
 */
export function planCategoryLabels(options: CategoryLabelOptions): CategoryLabelPlan {
  if (options.labels.length === 0)
    return { labels: [], angle: 0, room: 0 }
  return options.edge === 'top' || options.edge === 'bottom'
    ? planHorizontalEdge(options)
    : planVerticalEdge(options)
}

/** 根据未截断原文决定单个分类标签自身的文字方向；混排时返回 `undefined` 以沿用页面方向。 */
export function categoryLabelDirection(fullText: string): CategoryLabelDirection {
  return cutTextDirection(fullText)
}

/**
 * 计算标签在物理端对齐时的 SVG `text-anchor`。
 * 沿用页面方向时返回 `undefined`，交由 CSS `:dir(rtl)` 控制。
 */
export function categoryLabelTextAnchor(
  physicalEnd: 'left' | 'right',
  direction: CategoryLabelDirection,
): 'start' | 'end' | undefined {
  if (direction === undefined)
    return undefined
  if (physicalEnd === 'right')
    return direction === 'rtl' ? 'start' : 'end'
  return direction === 'rtl' ? 'end' : 'start'
}

/** 生成所有已缩短且仍绘制字形的标签命中目标（坐标在轴自身坐标系内）。 */
export function categoryLabelTargets(
  plan: CategoryLabelPlan,
  labels: readonly CategoryLabelInput[],
  position: CategoryLabelOptions['edge'],
  axisId: string,
): LabelTarget[] {
  const targets: LabelTarget[] = []
  for (const label of plan.labels) {
    if (!label.shortened || label.lines.length === 0)
      continue
    const input = labels[label.index]!
    const n = label.lines.length
    const key = `${axisId}-${label.index}`
    const w = label.width
    if (plan.angle > 0) {
      const y = position === 'bottom'
        ? LABEL_OFFSET - LABEL_LINE_HEIGHT / 2
        : -LABEL_OFFSET - LABEL_LINE_HEIGHT / 2
      targets.push({
        key,
        box: { x: input.offset - w, y, width: w, height: LABEL_LINE_HEIGHT },
        rotation: {
          angle: position === 'bottom' ? -plan.angle : plan.angle,
          originX: w,
          originY: LABEL_LINE_HEIGHT / 2,
        },
        text: input.fullText,
      })
      continue
    }
    const blockHeight = (n - 1) * LABEL_LINE_HEIGHT + LABEL_FONT_SIZE + 4
    if (position === 'bottom' || position === 'top') {
      const y = position === 'bottom'
        ? FLAT_BASELINE - LABEL_FONT_SIZE
        : -(TOP_BASELINE + (n - 1) * LABEL_LINE_HEIGHT) - LABEL_FONT_SIZE
      targets.push({
        key,
        box: { x: input.offset - w / 2, y, width: w, height: blockHeight },
        text: input.fullText,
      })
      continue
    }
    targets.push({
      key,
      box: {
        x: position === 'left' ? -LABEL_OFFSET - w : LABEL_OFFSET,
        y: input.offset - (n * LABEL_LINE_HEIGHT) / 2,
        width: w,
        height: n * LABEL_LINE_HEIGHT,
      },
      text: input.fullText,
    })
  }
  return targets
}
