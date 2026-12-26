import type { ComputedRef, Ref, VNodeChild } from 'vue'
import type { ChartLabelRoomValue, EdgeRooms, LabelRoomStore } from '../ChartAxis/labelRoom.js'
import type { NearestX } from '../nearestX.js'
import type {
  ChartContext,
  ChartMargin,
  ChartPointerEvent,
  ChartScale,
  ResolvedPoint,
  SeriesContext,
  SeriesDef,
} from '../types.js'
import type { ChartProps } from './types.js'
import { observeResize } from '@astryx-vue/core/internal/touch'
import { computed, onMounted, onScopeDispose, ref, shallowRef, useId, watch } from 'vue'
import { getChartSideAxes } from '../ChartAxis/chartAxisEdge.js'
import {
  applyLabelRooms,
  createLabelRoomStore,
  getNoRooms,
  labelRoomCaps,
  sideAxisPlotHeight,
} from '../ChartAxis/labelRoom.js'
import { computeLayout } from '../layout.js'
import { buildNearestX, needsIndex, scanNearestX } from '../nearestX.js'
import { isUtilityMarkType } from '../types.js'
import { useChartColors } from '../useChartColors.js'
import { isBandScale, whenIdle } from '../utils.js'
import { addTitleAllowance, AXIS_TITLE_ALLOWANCE } from './axisTitle.js'
import { DEFAULT_MARGIN } from './types.js'

export interface TitleLabelInset {
  edge: 'left' | 'right'
  value: number
}

function insetForTitleLabels(
  heading: HTMLElement,
  svg: SVGSVGElement,
  axes: readonly SVGGElement[],
  edge: TitleLabelInset['edge'],
  currentInset: number,
  plotAreaWidth: number,
  cap: number,
): TitleLabelInset | null {
  const scale = svg.getBoundingClientRect().width / plotAreaWidth
  if (!Number.isFinite(scale) || scale <= 0)
    return null
  const titleEdge = heading.getBoundingClientRect()[edge]
  let outmost = edge === 'left' ? Number.POSITIVE_INFINITY : Number.NEGATIVE_INFINITY
  for (const axis of axes) {
    for (const label of axis.querySelectorAll('text')) {
      if (label.parentElement?.style.opacity === '0')
        continue
      const box = label.getBoundingClientRect()
      if (box.width > 0) {
        outmost = edge === 'left'
          ? Math.min(outmost, box.left)
          : Math.max(outmost, box.right)
      }
    }
  }
  if (!Number.isFinite(outmost))
    return null
  const shift = edge === 'left' ? titleEdge - outmost : outmost - titleEdge
  const inset = currentInset + shift / scale
  // 对测量结果做 1/64px 取整，避免亚像素抖动触发循环更新。
  const value = Math.min(cap, Math.max(0, Math.round(inset * 64) / 64))
  return { edge, value }
}

/** 图表根算出来的一切：尺寸、比例尺、点位、配色和指针事件。 */
export interface ChartFrame {
  containerRef: Ref<HTMLElement | null>
  /** 放 svg 的绘图区元素。图例在左右两侧时量它的宽度。 */
  plotRef: Ref<HTMLElement | null>
  svgRef: Ref<SVGSVGElement | null>
  /** 标题容器元素，用来对齐连续数值侧轴的自动留白。 */
  titleRef: Ref<HTMLElement | null>
  /** 容器量到的宽度还没出来（服务端渲染，或者还没挂载）时是 0。 */
  containerWidth: ComputedRef<number>
  /** svg 能占的宽度：图例在左右两侧时是绘图区量到的宽度，否则就是容器宽度。还没量到时是 0。 */
  plotWidth: ComputedRef<number>
  safeHeight: ComputedRef<number>
  margin: ComputedRef<ChartMargin>
  innerWidth: ComputedRef<number>
  innerHeight: ComputedRef<number>
  xScale: ComputedRef<ChartScale>
  yScale: ComputedRef<SeriesContext['yScale']>
  yBandScale: ComputedRef<SeriesContext['yBandScale']>
  resolved: ComputedRef<Map<string, ResolvedPoint[]>>
  /** 交给各系列 `render()` 的上下文。 */
  seriesCtx: ComputedRef<SeriesContext>
  /** SVG 外的 HTML 覆盖层渲染器。 */
  overlayRenderers: Ref<(() => VNodeChild)[]>
  /** 提供给子组件的上下文，身份不变、字段是活的。 */
  chart: ChartContext
  /** 分类轴标签四边占位协调。 */
  labelStore: LabelRoomStore
  labelRoom: ChartLabelRoomValue
  hasCategoryScale: ComputedRef<boolean>
  setEventLayerRef: (element: unknown) => void
  handlePointerMove: (event: PointerEvent) => void
  handlePointerLeave: () => void
}

/** 把 `[0, ∞)` 之外的值（NaN、负数）压成 0，比例尺的取值域不能是负数。 */
function nonNegative(value: number): number {
  return Number.isFinite(value) ? Math.max(0, value) : 0
}

/**
 * 图表根的全部计算：量宽度、定尺寸、分配调色板、跑布局、分发指针事件。
 *
 * 宽度有两个来源：浏览器里量容器（`ResizeObserver`，量到之后一直用），
 * 量不到时用 `width` prop。服务端没有 DOM，只有 `width` 这一条路。
 */
export interface UseChartFrameOptions {
  isSideLegend?: () => boolean
  hasAxes?: () => boolean
  isStartLegend?: () => boolean
}

export function useChartFrame(
  props: ChartProps,
  isSideLegend: () => boolean = () => false,
  options: UseChartFrameOptions = {},
): ChartFrame {
  const containerRef = ref<HTMLElement | null>(null)
  const plotRef = ref<HTMLElement | null>(null)
  const svgRef = ref<SVGSVGElement | null>(null)
  const titleRef = ref<HTMLElement | null>(null)
  const titleLabelInset = shallowRef<TitleLabelInset | null>(null)
  // 还没量到就是 null，这样 `width` prop 才能当兜底。
  const measuredWidth = ref<number | null>(null)
  // 图例在左右两侧时绘图区量到的宽度；换了被量的元素就清空，等新的第一次上报。
  const measuredPlotWidth = ref<number | null>(null)
  const isMounted = ref(false)
  const canObserve = typeof ResizeObserver !== 'undefined'

  onMounted(() => {
    isMounted.value = true
    const element = containerRef.value
    if (!element || !canObserve)
      return
    const observer = new ResizeObserver((entries) => {
      const entry = entries[0]
      if (entry)
        measuredWidth.value = entry.contentRect.width
    })
    observer.observe(element)
    onScopeDispose(() => observer.disconnect())
  })

  // 图例在左右两侧时，它占掉一部分宽度，绘图区要按自己量到的宽度定尺寸，不能按整张图的宽度。
  if (canObserve) {
    watch(() => (isSideLegend() ? plotRef.value : null), (element, _previous, onCleanup) => {
      measuredPlotWidth.value = null
      if (!element)
        return
      const observer = new ResizeObserver((entries) => {
        const entry = entries[0]
        if (entry)
          measuredPlotWidth.value = entry.contentRect.width
      })
      observer.observe(element)
      onCleanup(() => observer.disconnect())
    }, { flush: 'post' })
  }

  const labelStore = createLabelRoomStore()
  const labelRooms = shallowRef<EdgeRooms>(getNoRooms())
  const unsubscribeLabelRoom = labelStore.subscribe(() => {
    labelRooms.value = labelStore.getRooms()
  })
  onScopeDispose(unsubscribeLabelRoom)

  const mayAlignTitle = computed(() => Boolean(
    props.title
    && (options.hasAxes?.() ?? false)
    && !(options.isStartLegend?.() ?? false)
    // 分类 y 轴自己管理留白，保持标签排布完全由渲染参数推导。
    && !props.series.some(mark => mark.layout.yBandKey != null),
  ))

  const baseMargin = computed<ChartMargin>(() => {
    const base = { ...DEFAULT_MARGIN, ...props.margin }
    const inset = titleLabelInset.value
    if (
      mayAlignTitle.value
      && inset
      && props.margin?.[inset.edge] === undefined
      && (inset.edge !== 'left' || !props.leftAxisTitle)
    ) {
      base[inset.edge] = inset.value
    }
    return base
  })
  const safeHeight = computed(() => nonNegative(props.height as number))
  const containerWidth = computed(() => measuredWidth.value ?? props.width ?? 0)
  // 服务端渲染和水合那一帧没有可量的元素，沿用容器宽度，两边输出一致；挂载后侧边图例要等绘图区报宽度。
  const plotWidth = computed(() => {
    if (!isSideLegend() || !canObserve || !isMounted.value)
      return containerWidth.value
    return measuredPlotWidth.value ?? 0
  })

  const labelCaps = computed(() => labelRoomCaps(baseMargin.value, safeHeight.value, plotWidth.value))
  const sidePlotHeight = computed(() => sideAxisPlotHeight({
    height: safeHeight.value,
    base: baseMargin.value,
    caps: labelCaps.value,
    rooms: labelRooms.value,
    allowance: { top: 0, bottom: props.bottomAxisTitle ? AXIS_TITLE_ALLOWANCE : 0 },
  }))
  const margin = computed<ChartMargin>(() => addTitleAllowance(
    applyLabelRooms(baseMargin.value, labelRooms.value, labelCaps.value),
    { bottom: props.bottomAxisTitle, left: props.leftAxisTitle },
  ))

  const innerWidth = computed(() => nonNegative(plotWidth.value - margin.value.left - margin.value.right))
  const innerHeight = computed(() => nonNegative(safeHeight.value - margin.value.top - margin.value.bottom))

  // 没写死颜色的主系列（自动配色或按点取色）各分一个调色板颜色。
  // 标注类标记不占调色板槽位。赋值时机和上游一样，在第一次画之前，
  // 但放在 watch 而不是渲染里，免得渲染带上副作用。
  const chartColors = useChartColors()
  watch(() => props.series, (series) => {
    const needsColor = series.filter(s => !isUtilityMarkType(s.type) && s.color == null)
    const palette = chartColors.categorical(Math.max(needsColor.length, 1))
    for (let i = 0; i < needsColor.length; i++)
      needsColor[i]._resolvedColor = palette[i % palette.length]
  }, { immediate: true })

  const layout = computed(() => computeLayout({
    data: props.data,
    xKey: props.xKey,
    series: props.series,
    width: innerWidth.value,
    height: innerHeight.value,
    yBaseline: props.yBaseline,
    yDomain: props.yDomain,
    xDomain: props.xDomain,
  }))

  const xScale = computed(() => layout.value.xScale)
  const yScale = computed(() => layout.value.yScale)
  const yBandScale = computed(() => layout.value.yBandScale)
  const resolved = computed(() => layout.value.resolved)

  // 只有真的换了值才更新 titleLabelInset；并避免 watch 在 `flush: 'post'` 时因为同一帧内
  // 连续重算 `margin` -> `layout` -> `titleLabelInset` 产生反馈循环。
  watch(
    [svgRef, titleRef, mayAlignTitle, () => props.margin, () => props.leftAxisTitle, plotWidth],
    (_values, _prev, onCleanup) => {
      const svg = svgRef.value
      const heading = titleRef.value
      if (!svg)
        return
      if (!mayAlignTitle.value || !heading) {
        if (titleLabelInset.value !== null)
          titleLabelInset.value = null
        return
      }
      const edge = getComputedStyle(heading).direction === 'rtl' ? 'right' : 'left'
      if (props.margin?.[edge] !== undefined || (edge === 'left' && props.leftAxisTitle)) {
        if (titleLabelInset.value !== null)
          titleLabelInset.value = null
        return
      }
      const sideAxes = getChartSideAxes(svg, edge)
      const measure = (): void => {
        const next = insetForTitleLabels(
          heading,
          svg,
          sideAxes,
          edge,
          margin.value[edge],
          plotWidth.value,
          labelCaps.value[edge],
        )
        const current = titleLabelInset.value
        if (current?.edge !== next?.edge || current?.value !== next?.value)
          titleLabelInset.value = next
      }
      if (sideAxes.length === 0 || !canObserve) {
        measure()
        return
      }
      let measured = false
      const runMeasure = (): void => {
        measured = true
        measure()
      }
      const stops = sideAxes.map(axis => observeResize(axis, runMeasure))
      if (!measured)
        runMeasure()
      onCleanup(() => {
        for (const stop of stops)
          stop()
      })
    },
    { flush: 'post' },
  )

  const seriesCtx = computed<SeriesContext>(() => ({
    data: props.data,
    xKey: props.xKey,
    xScale: layout.value.xScale,
    yScale: layout.value.yScale,
    yBandScale: layout.value.yBandScale,
    width: innerWidth.value,
    height: innerHeight.value,
  }))

  // ── 指针事件 ──────────────────────────────────────────────────────────
  // 图表根只有一层指针捕获，交互子组件订阅这一条流。
  const pointerHandlers = new Set<(event: ChartPointerEvent) => void>()
  const overlayRenderers = ref<(() => VNodeChild)[]>([])
  const eventLayerRef = ref<SVGRectElement | null>(null)
  let nearestIndex: NearestX | null = null

  function setEventLayerRef(element: unknown): void {
    eventLayerRef.value = (element as SVGRectElement | null) ?? null
  }

  // 大布局在浏览器空闲时预构建 x 排序索引；布局变化或卸载时作废旧索引并取消未执行任务。
  watch(
    [eventLayerRef, () => layout.value.resolved],
    ([eventLayer, currentResolved], _prev, onCleanup) => {
      nearestIndex = null
      if (!eventLayer || !needsIndex(currentResolved))
        return
      const cancel = whenIdle(() => {
        if (pointerHandlers.size > 0)
          nearestIndex = buildNearestX(currentResolved)
      })
      onCleanup(cancel)
    },
    { flush: 'post' },
  )

  onScopeDispose(() => {
    nearestIndex = null
  })

  function registerOverlay(renderer: () => VNodeChild): () => void {
    overlayRenderers.value = [...overlayRenderers.value, renderer]
    return () => {
      overlayRenderers.value = overlayRenderers.value.filter(item => item !== renderer)
    }
  }

  function onPointer(handler: (event: ChartPointerEvent) => void): () => void {
    pointerHandlers.add(handler)
    return () => {
      pointerHandlers.delete(handler)
    }
  }

  function dispatch(event: ChartPointerEvent): void {
    for (const handler of pointerHandlers)
      handler(event)
  }

  function handlePointerMove(event: PointerEvent): void {
    const svg = svgRef.value
    const target = event.currentTarget as SVGRectElement | null
    if (!svg || !target || pointerHandlers.size === 0)
      return
    const point = svg.createSVGPoint()
    point.x = event.clientX
    point.y = event.clientY
    const matrix = target.getScreenCTM()?.inverse()
    if (!matrix)
      return
    const cursor = point.matrixTransform(matrix)

    // 找最近的点只看横向距离：整根竖列都是悬停区。
    const nearest = nearestIndex
      ? nearestIndex(cursor.x)
      : scanNearestX(layout.value.resolved, cursor.x)
    dispatch({ x: cursor.x, y: cursor.y, nearest, active: event.buttons > 0 })
  }

  function handlePointerLeave(): void {
    dispatch({ x: -1, y: -1, nearest: null, active: false })
  }

  const chart: ChartContext = {
    get width() {
      return innerWidth.value
    },
    get height() {
      return innerHeight.value
    },
    get margin() {
      return margin.value
    },
    get data() {
      return props.data
    },
    get xKey() {
      return props.xKey
    },
    get xScale() {
      return layout.value.xScale
    },
    get yScale() {
      return layout.value.yScale
    },
    get yBandScale() {
      return layout.value.yBandScale
    },
    get resolved() {
      return layout.value.resolved
    },
    get formatXValue() {
      return props.formatXValue
    },
    onPointer,
    registerOverlay,
    svgRef,
  }

  const hasCategoryScale = computed(() => isBandScale(layout.value.xScale) || layout.value.yBandScale != null)

  const labelRoom: ChartLabelRoomValue = {
    store: labelStore,
    get caps() {
      return labelCaps.value
    },
    get sidePlotHeight() {
      return sidePlotHeight.value
    },
    get base() {
      return baseMargin.value
    },
    anchorName: '',
  }

  return {
    containerRef,
    plotRef,
    svgRef,
    titleRef,
    containerWidth,
    plotWidth,
    safeHeight,
    margin,
    innerWidth,
    innerHeight,
    xScale,
    yScale,
    yBandScale,
    resolved,
    seriesCtx,
    overlayRenderers,
    chart,
    labelStore,
    labelRoom,
    hasCategoryScale,
    setEventLayerRef,
    handlePointerMove,
    handlePointerLeave,
  }
}

/** 一次渲染里唯一的 id，给 clipPath 和无障碍描述引用。 */
export function useChartIds(): { clipId: string, descId: string } {
  const chartId = useId()
  // SVG 的 `url(#id)` 里不能出现 `:`。
  return {
    clipId: `plot-${chartId.replace(/:/g, '')}`,
    descId: `${chartId}-desc`,
  }
}

/** 图表根已经把系列按 `_uid` 算好了点位，这里按同一个身份取回来。 */
export function seriesPoints(
  series: SeriesDef,
  resolved: Map<string, ResolvedPoint[]>,
): ResolvedPoint[] | undefined {
  return series._uid ? resolved.get(series._uid) : undefined
}
