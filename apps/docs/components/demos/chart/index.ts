import { defineDemo } from '../../demo-infra/defineDemo'
import bandDemo from './band-reference.vue'
import bandSource from './band-reference.vue?raw&highlighted'
import barDemo from './bar.vue'
import barSource from './bar.vue?raw&highlighted'
import brushDemo from './brush.vue'
import brushSource from './brush.vue?raw&highlighted'
import candlestickDemo from './candlestick.vue'
import candlestickSource from './candlestick.vue?raw&highlighted'
import tooltipDemo from './custom-tooltip.vue'
import tooltipSource from './custom-tooltip.vue?raw&highlighted'
import dotDemo from './dot.vue'
import dotSource from './dot.vue?raw&highlighted'
import errorBarDemo from './error-bar.vue'
import errorBarSource from './error-bar.vue?raw&highlighted'
import lineDemo from './line.vue'
import lineSource from './line.vue?raw&highlighted'
import m4Demo from './m4.vue'
import m4Source from './m4.vue?raw&highlighted'
import radialPieDemo from './radial-pie.vue'
import radialPieSource from './radial-pie.vue?raw&highlighted'
import radialSpiderDemo from './radial-spider.vue'
import radialSpiderSource from './radial-spider.vue?raw&highlighted'
import rangeDemo from './range.vue'
import rangeSource from './range.vue?raw&highlighted'
import sankeyDemo from './sankey.vue'
import sankeySource from './sankey.vue?raw&highlighted'
import selectDemo from './select.vue'
import selectSource from './select.vue?raw&highlighted'
import areaDemo from './stacked-area.vue'
import areaSource from './stacked-area.vue?raw&highlighted'
import threeDBarDemo from './three-d-bar.vue'
import threeDBarSource from './three-d-bar.vue?raw&highlighted'
import threeDScatterDemo from './three-d-scatter.vue'
import threeDScatterSource from './three-d-scatter.vue?raw&highlighted'
import threeDSurfaceDemo from './three-d-surface.vue'
import threeDSurfaceSource from './three-d-surface.vue?raw&highlighted'
import trendLineDemo from './trend-line.vue'
import trendLineSource from './trend-line.vue?raw&highlighted'
import zoomDemo from './zoom.vue'
import zoomSource from './zoom.vue?raw&highlighted'

const chartClass = 'charts-demo'

export const chartsLine = defineDemo(lineDemo, lineSource, { className: chartClass })
export const chartsM4 = defineDemo(m4Demo, m4Source, { className: chartClass })
export const chartsRadialPie = defineDemo(radialPieDemo, radialPieSource, { className: chartClass })
export const chartsRadialSpider = defineDemo(radialSpiderDemo, radialSpiderSource, { className: chartClass })
export const chartsRange = defineDemo(rangeDemo, rangeSource, { className: chartClass })
export const chartsBar = defineDemo(barDemo, barSource, { className: chartClass })
export const chartsBrush = defineDemo(brushDemo, brushSource, { className: chartClass })
export const chartsSelect = defineDemo(selectDemo, selectSource, { className: chartClass })
export const chartsSankey = defineDemo(sankeyDemo, sankeySource, { className: chartClass })
export const chartsThreeDBar = defineDemo(threeDBarDemo, threeDBarSource, { className: chartClass })
export const chartsThreeDScatter = defineDemo(threeDScatterDemo, threeDScatterSource, { className: chartClass })
export const chartsThreeDSurface = defineDemo(threeDSurfaceDemo, threeDSurfaceSource, { className: chartClass })
export const chartsStackedArea = defineDemo(areaDemo, areaSource, { className: chartClass })
export const chartsDot = defineDemo(dotDemo, dotSource, { className: chartClass })
export const chartsBandReference = defineDemo(bandDemo, bandSource, { className: chartClass })
export const chartsTrendLine = defineDemo(trendLineDemo, trendLineSource, { className: chartClass })
export const chartsErrorBar = defineDemo(errorBarDemo, errorBarSource, { className: chartClass })
export const chartsCandlestick = defineDemo(candlestickDemo, candlestickSource, { className: chartClass })
export const chartsCustomTooltip = defineDemo(tooltipDemo, tooltipSource, { className: chartClass })
export const chartsZoom = defineDemo(zoomDemo, zoomSource, { className: chartClass })
