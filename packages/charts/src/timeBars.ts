import { timeInstant } from './timeScale.js'
import {
  barSlot,
  CATEGORY_PADDING,
  smallestPositiveGap,
  TINT_PAD,
} from './utils.js'

/**
 * 参与时间柱宽预算的去重时刻列表（升序）：
 * 仅纳入落在闭区间域内、且至少包含一个柱列自有属性的数据行。
 */
export function barInstants(
  data: readonly Record<string, unknown>[],
  xKey: string,
  barKeys: readonly string[],
  domain: readonly [number, number],
): number[] {
  const lo = Math.min(domain[0], domain[1])
  const hi = Math.max(domain[0], domain[1])
  const seen = new Set<number>()
  for (const row of data) {
    if (!barKeys.some(key => Object.hasOwn(row, key)))
      continue
    const instant = timeInstant(row[xKey])
    if (instant >= lo && instant <= hi)
      seen.add(instant)
  }
  return [...seen].sort((a, b) => a - b)
}

export interface TimeBarBudget {
  /** x 范围两端各预留的内缩像素距离。 */
  readonly inset: number
  /** 单组柱子的总宽度（像素）；为 0 时不绘制柱子。 */
  readonly groupWidth: number
}

/**
 * 计算时间柱状图的范围两端内缩与单组柱宽：
 * - 无有效时刻：仅保留其他标记的 overhang；
 * - 单时刻：按单个普通分类带的比例计算组宽；
 * - 多时刻：按最小相邻时刻间隔计算槽位与内缩，确保与分类柱留白一致。
 */
export function timeBarBudget({
  instants,
  domain,
  width,
  overhang,
}: {
  instants: readonly number[]
  domain: readonly [number, number]
  width: number
  overhang: number
}): TimeBarBudget {
  const half = width / 2
  const other = Math.max(0, overhang)
  if (!(width > 0))
    return { inset: 0, groupWidth: 0 }
  if (instants.length === 0)
    return { inset: Math.min(half, other), groupWidth: 0 }
  const fill = 1 - CATEGORY_PADDING
  if (instants.length === 1) {
    const groupWidth = (fill * width) / (1 + CATEGORY_PADDING)
    const inset = Math.min(half, Math.max(groupWidth / 2, other))
    const collapsed = !(width - 2 * inset > 0) && domain[0] !== domain[1]
    return { inset, groupWidth: collapsed ? 0 : groupWidth }
  }
  const gap = smallestPositiveGap(instants) ?? 0
  const span = Math.abs(domain[1] - domain[0])
  if (!(gap > 0) || !(span > 0))
    return { inset: Math.min(half, other), groupWidth: 0 }
  const reserve = fill / 2 + CATEGORY_PADDING
  let slot = (gap * width) / (span + 2 * reserve * gap)
  let inset = reserve * slot
  if (inset < other) {
    inset = Math.min(half, other)
    slot = (gap * (width - 2 * inset)) / span
  }
  return { inset, groupWidth: Math.max(0, fill * slot) }
}

/**
 * 计算单根柱子在组内的宽度以及其中心相对组中心的偏移。
 */
export function barInGroup(
  groupWidth: number,
  index: number,
  count: number,
): { width: number, offset: number } {
  const { width, start } = barSlot(groupWidth, index, count)
  return { width, offset: -groupWidth / 2 + start + width / 2 }
}

/** 指针交互视角下同一时刻的一组时间柱。 */
export interface TimeBarGroup {
  /** 组中心在绘图区的 x 像素坐标。 */
  readonly center: number
  /** 该组对应的时间戳。 */
  readonly instant: number
  /** 落在此时刻的数据行（按输入顺序）及其是否绘制了柱子。 */
  readonly rows: readonly { index: number, hasBar: boolean }[]
}

/**
 * 按中心距离选取距指针最近的柱组（等距取首行下标更小者），
 * 并返回卡片与高亮使用的行：优先首个绘制了柱子的行，否则取首行。
 */
export function pickTimeBarRow(
  groups: readonly TimeBarGroup[],
  pointerX: number,
): { group: TimeBarGroup, index: number } | null {
  let best: TimeBarGroup | null = null
  let bestDistance = Number.POSITIVE_INFINITY
  for (const group of groups) {
    const distance = Math.abs(group.center - pointerX)
    if (
      distance < bestDistance
      || (distance === bestDistance
        && best != null
        && group.rows[0]!.index < best.rows[0]!.index)
    ) {
      best = group
      bestDistance = distance
    }
  }
  if (!best || best.rows.length === 0)
    return null
  const withBar = best.rows.find(row => row.hasBar)
  return { group: best, index: (withBar ?? best.rows[0]!).index }
}

/**
 * 计算 `center` 处柱组的悬停高亮带：组宽两侧各外扩 `TINT_PAD`（最多 8px），
 * 并夹紧到绘图区边界以及与左右相邻组中心的中点。
 */
export function timeBarTint(
  center: number,
  groupWidth: number,
  centers: readonly number[],
  plotWidth: number,
): { x: number, width: number } {
  let left = Math.max(0, center - groupWidth / 2 - TINT_PAD)
  let right = Math.min(plotWidth, center + groupWidth / 2 + TINT_PAD)
  for (const other of centers) {
    if (other < center)
      left = Math.max(left, (other + center) / 2)
    else if (other > center)
      right = Math.min(right, (other + center) / 2)
  }
  return { x: left, width: Math.max(0, right - left) }
}
