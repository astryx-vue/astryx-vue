/**
 * @file chartAxisEdge.ts
 * @input 连续数值侧轴的物理边（'left' 或 'right'）
 * @output 供 ChartAxis 标记侧轴与 Chart 测量标题对齐留白的私有辅助函数
 * @position 图表包内部私有工具，不作为主题或对外 API 挂点
 */

export type ChartAxisSide = 'left' | 'right'

export const CHART_AXIS_EDGE_ATTR = 'data-astryx-chart-axis-edge'

export function getChartSideAxes(svg: SVGSVGElement, edge: ChartAxisSide): SVGGElement[] {
  return Array.from(
    svg.querySelectorAll<SVGGElement>(`[${CHART_AXIS_EDGE_ATTR}="${edge}"]`),
  )
}
