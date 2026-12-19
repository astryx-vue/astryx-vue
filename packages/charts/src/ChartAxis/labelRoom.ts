import type { ScaleBand } from 'd3-scale'
import type { InjectionKey } from 'vue'
import type { ChartMargin } from '../types.js'
import type { AxisEdge } from './categoryLabelTypes.js'

/** 顶/底分类轴标签最多可占用的图表高度比例。 */
const HORIZONTAL_EDGE_SHARE = 0.25
/** 左/右分类轴标签最多可占用的图表宽度比例。 */
const VERTICAL_EDGE_SHARE = 0.3

/** 覆盖在缩短图表文字上的目标框，坐标相对 SVG 左上角（物理 CSS 像素）。 */
export interface TruncationTargetBox {
  readonly x: number
  readonly y: number
  readonly width: number
  readonly height: number
}

/** 倾斜文字目标框的旋转参数。 */
export interface TruncationTargetRotation {
  /** 顺时针角度（度），与 SVG `rotate()` 一致。 */
  readonly angle: number
  /** 旋转中心相对目标框左上角的偏移。 */
  readonly originX: number
  readonly originY: number
}

export type EdgeRooms = Readonly<Partial<Record<AxisEdge, number>>>

export interface LabelTarget {
  readonly key: string
  /** 标签的估算矩形框，坐标相对 SVG 左上角（CSS 像素）。 */
  readonly box: TruncationTargetBox
  /** 标签倾斜绘制时的旋转信息。 */
  readonly rotation?: TruncationTargetRotation
  /** 悬停或轻触时展示的完整文字。 */
  readonly text: string
}

export interface AxisLabelReport {
  readonly edge: AxisEdge
  readonly room: number
  readonly targets: readonly LabelTarget[]
}

export interface LabelRoomStore {
  set: (id: string, report: AxisLabelReport) => void
  remove: (id: string) => void
  subscribe: (listener: () => void) => () => void
  getRooms: () => EdgeRooms
  getTargets: () => readonly LabelTarget[]
}

const NO_ROOMS: EdgeRooms = Object.freeze({})
const NO_TARGETS: readonly LabelTarget[] = Object.freeze([])

export function getNoRooms(): EdgeRooms {
  return NO_ROOMS
}

export function getNoTargets(): readonly LabelTarget[] {
  return NO_TARGETS
}

const EDGES: readonly AxisEdge[] = ['top', 'right', 'bottom', 'left']

function sameRooms(a: EdgeRooms, b: EdgeRooms): boolean {
  return EDGES.every(edge => a[edge] === b[edge])
}

function targetKey(target: LabelTarget): string {
  const { box, rotation } = target
  return [
    target.key,
    box.x,
    box.y,
    box.width,
    box.height,
    rotation?.angle ?? 0,
    rotation?.originX ?? 0,
    rotation?.originY ?? 0,
    target.text,
  ].join('\u0000')
}

function sameTargets(
  a: readonly LabelTarget[],
  b: readonly LabelTarget[],
): boolean {
  return (
    a.length === b.length
    && a.every((target, i) => targetKey(target) === targetKey(b[i]!))
  )
}

/**
 * 收集同一张图表上各分类轴上报的空间需求与缩短标签目标。
 * 内容未变化时保持快照引用不变，避免无意义的重复渲染。
 * 移除动作延后到微任务结束，防止同一更新周期内“先卸后挂”闪掉已有占位。
 */
export function createLabelRoomStore(): LabelRoomStore {
  const reports = new Map<string, AxisLabelReport>()
  const listeners = new Set<() => void>()
  let rooms: EdgeRooms = NO_ROOMS
  let targets: readonly LabelTarget[] = NO_TARGETS

  const emit = (): void => {
    for (const listener of listeners)
      listener()
  }

  const pendingRemovals = new Set<string>()
  const flushRemovals = (): void => {
    let removed = false
    for (const id of pendingRemovals)
      removed = reports.delete(id) || removed
    pendingRemovals.clear()
    if (removed)
      emit()
  }

  return {
    set(id, report) {
      pendingRemovals.delete(id)
      reports.set(id, report)
      emit()
    },
    remove(id) {
      if (!reports.has(id))
        return
      if (pendingRemovals.size === 0)
        queueMicrotask(flushRemovals)
      pendingRemovals.add(id)
    },
    subscribe(listener) {
      listeners.add(listener)
      return () => {
        listeners.delete(listener)
      }
    },
    getRooms() {
      const next: Partial<Record<AxisEdge, number>> = {}
      for (const { edge, room } of reports.values())
        next[edge] = Math.max(next[edge] ?? 0, room)
      if (!sameRooms(rooms, next))
        rooms = Object.freeze(next)
      return rooms
    },
    getTargets() {
      const next = Array.from(reports.values()).flatMap(report => report.targets)
      if (!sameTargets(targets, next))
        targets = next.length === 0 ? NO_TARGETS : Object.freeze(next)
      return targets
    },
  }
}

/** 计算四边标签各自允许占用的最大空间：取基础 margin 与比例上限的较大值。 */
export function labelRoomCaps(
  base: ChartMargin,
  chartHeight: number,
  chartWidth: number,
): ChartMargin {
  return {
    top: Math.max(base.top, chartHeight * HORIZONTAL_EDGE_SHARE),
    bottom: Math.max(base.bottom, chartHeight * HORIZONTAL_EDGE_SHARE),
    left: Math.max(base.left, chartWidth * VERTICAL_EDGE_SHARE),
    right: Math.max(base.right, chartWidth * VERTICAL_EDGE_SHARE),
  }
}

/** 把各边上报的空间夹到 `[base, caps]` 后合并进 margin；无人上报时原样返回 `base`。 */
export function applyLabelRooms(
  base: ChartMargin,
  rooms: EdgeRooms,
  caps: ChartMargin,
): ChartMargin {
  const resolve = (edge: AxisEdge): number => {
    const room = rooms[edge]
    return room == null
      ? base[edge]
      : Math.max(base[edge], Math.min(room, caps[edge]))
  }
  if (EDGES.every(edge => rooms[edge] == null))
    return base
  return {
    top: resolve('top'),
    right: resolve('right'),
    bottom: resolve('bottom'),
    left: resolve('left'),
  }
}

/** 侧轴规划绘图区高度时相对实际高度预留的极小余量（px），防止浮点舍入导致循环抖动。 */
export const SIDE_PLAN_MARGIN = 1e-6

/**
 * 侧向分类轴规划带宽时使用的绘图区高度：
 * 对存在分类轴的顶/底边直接按上限扣除，使侧轴规划结果不依赖顶/底边的实时上报高度，消除耦合反馈。
 */
export function sideAxisPlotHeight({
  height,
  base,
  caps,
  rooms,
  allowance,
}: {
  /** 图表外框总高度。 */
  height: number
  base: ChartMargin
  caps: ChartMargin
  rooms: EdgeRooms
  /** 标签空间外侧额外为轴标题预留的高度。 */
  allowance: { readonly top: number, readonly bottom: number }
}): number {
  const top = rooms.top == null ? base.top : caps.top
  const bottom = rooms.bottom == null ? base.bottom : caps.bottom
  return Math.max(
    0,
    height - top - bottom - allowance.top - allowance.bottom - SIDE_PLAN_MARGIN,
  )
}

/**
 * 按规划高度计算分类比例尺每个 band 的中心位置，并保留原有方向（正向或反向）。
 * 结果只依赖 domain、padding 与 `planHeight`，不随实际绘制高度微小波动。
 */
export function sideBandCenters(
  scale: ScaleBand<string>,
  planHeight: number,
): number[] {
  const [start, end] = scale.range()
  const planned = scale
    .copy()
    .range(start <= end ? [0, planHeight] : [planHeight, 0])
  const half = planned.bandwidth() / 2
  return scale.domain().map(value => (planned(value) ?? 0) + half)
}

export interface ChartLabelRoomValue {
  readonly store: LabelRoomStore
  /** 四边各自允许占用的最大空间。 */
  readonly caps: ChartMargin
  /** 左/右分类轴规划标签时使用的绘图区高度。 */
  readonly sidePlotHeight: number
  /** 基础 margin，不随标签上报变化，侧轴用它估算首尾行外侧空间。 */
  readonly base: ChartMargin
  /** SVG 的 CSS anchor 名称，供截断提示目标定位。 */
  readonly anchorName: string
}

/** 包内部上下文键：Chart 向其内部 ChartAxis 提供分类标签空间协调能力。 */
export const chartLabelRoomKey: InjectionKey<ChartLabelRoomValue | null> = Symbol('astryx-chart-label-room')
