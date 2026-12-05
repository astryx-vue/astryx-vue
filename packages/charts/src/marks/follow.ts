import type { ResolvedPoint, SeriesContext, SeriesDef } from '../types.js'
import { warnOnce } from '../devWarning.js'
import { seriesFill } from '../markColor.js'

/**
 * 标注类标记跟随同一张图里的某个系列：`band()` 跟随折线取它的颜色，
 * `errorBar()` 跟随柱子画在那根柱子上。
 *
 * 链接记的是系列对象本身而不是 key，因为 key 可以重名。只有类型对、并且就在这一次
 * 渲染的 `series` 里的系列才算数，所以上一次渲染留下的定义不会提供任何值。链接是
 * 标记定义自己的可枚举属性，展开复制（`{ ...band(...) }`）后仍然带着它。
 */

/** 能跟随别的系列的标注类标记。 */
export type LinkKind = 'band' | 'errorBar'

/** 每种标注类标记能跟随的系列类型。 */
const OWNER_TYPE: Record<LinkKind, string> = {
  band: 'line',
  errorBar: 'bar',
}

/**
 * 标注类标记的 `series` 选项要的东西：只有 `follow()` 造得出的不透明句柄。
 */
export interface FollowedSeries {
  /** 一个任何值都不带的标记字段，所以只有 `follow()` 能产出这个类型。 */
  readonly '@astryx-vue/charts/followed-series': never
}

const FOLLOW_HANDLE = Symbol.for('@astryx-vue/charts/follow')
const LINK = Symbol.for('@astryx-vue/charts/link')
const LINKED_COLOR = Symbol.for('@astryx-vue/charts/link-color')

interface SeriesLink {
  owner: SeriesDef
  kind: LinkKind
}

/**
 * 让一个标注类标记跟随同一张图里的系列。跟随折线的 band 用那条线的颜色；
 * 跟随柱子的 errorBar 画在那根柱子上。同一个定义也要放进图表的 `series`。
 *
 * @example
 * ```
 * const forecast = line('forecast')
 * const series = [
 *   band({ series: follow(forecast), upper: 'hi', lower: 'lo' }),
 *   forecast,
 * ]
 * ```
 */
export function follow(series: SeriesDef): FollowedSeries {
  return { [FOLLOW_HANDLE]: series } as unknown as FollowedSeries
}

/**
 * 标记工厂收到 `series` 选项时调用：是 `follow()` 的句柄就把链接记在标记定义上。
 * `series` 只有是 `undefined` 时才算没给；给了别的值就是用错了，开发期警告一次。
 */
export function attachSeries(mark: SeriesDef, kind: LinkKind, series: unknown): void {
  if (series === undefined)
    return
  const owner = (series as Record<symbol, unknown> | null)?.[FOLLOW_HANDLE]
  if (typeof owner === 'object' && owner !== null) {
    // 可枚举的自有属性，对象展开会把链接一起复制过去。
    (mark as unknown as Record<symbol, SeriesLink>)[LINK] = { owner: owner as SeriesDef, kind }
    return
  }
  warnOnce(`charts/${kind}/series-not-follow-handle`, kind, `series takes follow(${OWNER_TYPE[kind]}).`)
}

/** 标记定义自己带的、类型和标记类型一致的链接。继承来的、或改了类型的副本都不算。 */
function linkOf(def: SeriesDef): SeriesLink | undefined {
  if (!Object.hasOwn(def, LINK))
    return undefined
  const link = (def as unknown as Record<symbol, unknown>)[LINK] as SeriesLink | undefined
  return typeof link === 'object' && link !== null && link.kind === def.type ? link : undefined
}

/** 一次渲染里，带链接的标注类标记要改的东西。 */
export interface MarkLinks {
  /** 带颜色链接的标记用的渲染上下文；没有就用图表的。 */
  context: (def: SeriesDef, ctx: SeriesContext) => SeriesContext
  /** 带位置链接的标记要画的点；只影响画，指针事件和图表上下文仍用布局算的点。 */
  points: (def: SeriesDef, own: ResolvedPoint[]) => ResolvedPoint[]
  /** 链接断开的标记种类，开发期每种警告一次。 */
  broken: ReadonlySet<LinkKind>
}

export const LINK_WARNINGS: Record<LinkKind, string> = {
  band: 'A band follows a series that is not a line in this chart, so it paints with the fallback color. Pass follow() a line() definition that is in series.',
  errorBar: 'An error bar follows a series that is not a bar in this chart, so it draws at its own x. Pass follow() a bar() definition that is in series.',
}

/**
 * 解析这一次渲染里所有带链接的标记。在分配调色板和布局之后调用，
 * 所以没写死颜色的折线已经有了调色板颜色。没有任何标记带链接时返回 undefined。
 */
export function resolveMarkLinks(
  series: readonly SeriesDef[],
  resolved: ReadonlyMap<string, ResolvedPoint[]>,
): MarkLinks | undefined {
  const linked = series.filter(def => linkOf(def) !== undefined)
  if (linked.length === 0)
    return undefined
  const members = new Set(series)
  const colors = new Map<SeriesDef, string>()
  const points = new Map<SeriesDef, Map<number, number>>()
  const broken = new Set<LinkKind>()

  for (const def of linked) {
    const { owner, kind } = linkOf(def)!
    if (!members.has(owner) || owner.type !== OWNER_TYPE[kind]) {
      broken.add(kind)
      continue
    }
    if (kind === 'band') {
      colors.set(def, seriesFill(owner, owner.color))
      continue
    }
    // 柱子在线性 x 轴上算不出点，这时须线保留自己的 x。
    const ownerPoints = owner._uid ? resolved.get(owner._uid) : undefined
    if (ownerPoints && ownerPoints.length > 0)
      points.set(def, new Map(ownerPoints.map(p => [p.dataIndex, p.px])))
  }

  return {
    context(def, ctx) {
      const color = colors.get(def)
      return color === undefined ? ctx : { ...ctx, [LINKED_COLOR]: color } as SeriesContext
    },
    points(def, own) {
      const ownerX = points.get(def)
      if (!ownerX)
        return own
      return own.map((p) => {
        const px = ownerX.get(p.dataIndex)
        return px === undefined ? p : { ...p, px }
      })
    },
    broken,
  }
}

/** 链接解析放在渲染上下文上的颜色。 */
export function linkedColorOf(ctx: SeriesContext | undefined): string | undefined {
  const color = (ctx as Record<symbol, unknown> | undefined)?.[LINKED_COLOR]
  return typeof color === 'string' ? color : undefined
}
