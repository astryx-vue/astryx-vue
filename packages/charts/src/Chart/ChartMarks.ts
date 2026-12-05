import type { PropType, VNodeArrayChildren } from 'vue'
import type { LinkKind } from '../marks/follow.js'
import type { ResolvedPoint, SeriesContext, SeriesDef } from '../types.js'
import { devWarn } from '@astryx-vue/core'
import { defineComponent, h, onMounted, onUpdated } from 'vue'
import { LINK_WARNINGS, resolveMarkLinks } from '../marks/follow.js'

/**
 * 把每个系列的画法装进一个按绘图区裁切的组里。
 *
 * 裁切是为了让曲线过冲（monotone / natural 会在端点外拱出去一点）跑不到内边距里。
 * 每个系列一个 `<g>`，键用布局分配的 `_uid`（`key` 可以重名，不能当键）。
 *
 * 用 `follow()` 跟随别的系列的标注类标记在这里解析：每次渲染都现解析，
 * 因为主题切换会改调色板颜色而不换 `series` 数组。
 */
export default defineComponent({
  name: 'AstryxChartMarks',
  props: {
    series: { type: Array as PropType<SeriesDef[]>, required: true },
    resolved: { type: Object as PropType<Map<string, ResolvedPoint[]>>, required: true },
    seriesCtx: { type: Object as PropType<SeriesContext>, required: true },
    clipId: { type: String, required: true },
  },
  setup(props) {
    // 链接断开的每种标记，每次挂载只警告一次。警告放到渲染之后再打，渲染本身不带副作用。
    const warned = new Set<LinkKind>()
    let pending: ReadonlySet<LinkKind> | undefined
    function flushWarnings(): void {
      pending?.forEach((kind) => {
        if (warned.has(kind))
          return
        warned.add(kind)
        devWarn('Chart', LINK_WARNINGS[kind])
      })
      pending = undefined
    }
    onMounted(flushWarnings)
    onUpdated(flushWarnings)

    return () => {
      const links = resolveMarkLinks(props.series, props.resolved)
      pending = links?.broken
      return h(
        'g',
        { 'clip-path': `url(#${props.clipId})` },
        props.series.map((series) => {
          const points = series._uid ? props.resolved.get(series._uid) : undefined
          if (!points || !series.render)
            return null
          const content = links
            ? series.render(links.points(series, points), links.context(series, props.seriesCtx))
            : series.render(points, props.seriesCtx)
          // `VNodeChild` 里有 `void`，`RawChildren` 收不下，包一层数组再断言成子节点数组。
          return h('g', { key: series._uid }, [content] as VNodeArrayChildren)
        }),
      )
    }
  },
})
