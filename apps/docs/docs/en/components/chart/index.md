---
layout: component-docs
title: Chart
outline: false
footer: false
---

<script setup lang="ts">
import {
  chartsBandReference,
  chartsBar,
  chartsBrush,
  chartsCandlestick,
  chartsCustomTooltip,
  chartsDot,
  chartsErrorBar,
  chartsLine,
  chartsM4,
  chartsRadialPie,
  chartsRadialSpider,
  chartsRange,
  chartsSankey,
  chartsSelect,
  chartsStackedArea,
  chartsThreeDBar,
  chartsThreeDScatter,
  chartsThreeDSurface,
  chartsTrendLine,
  chartsZoom,
} from '../../../../components/demos/chart'
</script>

## Overview

`@astryx-vue/charts` uses d3 to calculate scales and geometry, then renders SVG with Vue. Each chart contains a `<Chart>` canvas and one or more series, such as lines, bars, or areas.

## Install

::: code-group
```sh [pnpm]
pnpm add @astryx-vue/charts
```

```sh [npm]
npm install @astryx-vue/charts
```

```sh [yarn]
yarn add @astryx-vue/charts
```

```sh [bun]
bun add @astryx-vue/charts
```
:::

`@astryx-vue/charts` depends on `@astryx-vue/core` and `vue`. Make sure both are installed in your project.

The library includes base styles. Import the full stylesheet in your entry file:

```ts
import '@astryx-vue/charts/charts.css'
```

To load styles on demand, import individual files from `@astryx-vue/charts/styles/`, such as `chart.css`, `chart-axis.css`, `chart-grid.css`, `chart-legend.css`, `chart-tooltip.css`, or `chart-swatch.css`.

## Your first chart

A minimal chart requires three props on `<Chart>`:
- `data`: An array of objects where each item represents one row of data.
- `xKey`: The field name in each row to use for the horizontal x-axis.
- `series`: An array of series definitions created with functions such as `line()` or `bar()`.

Here is the shortest working line chart:

```vue
<script setup lang="ts">
import { Chart, ChartAxis, ChartGrid, line } from '@astryx-vue/charts'

// 1. Prepare data
const data = [
  { month: 'Jan', revenue: 100, cost: 60 },
  { month: 'Feb', revenue: 150, cost: 80 },
  { month: 'Mar', revenue: 120, cost: 70 },
]

// 2. Define series: two lines reading revenue and cost
const series = [
  line('revenue', { label: 'Revenue' }),
  line('cost', { label: 'Cost' }),
]
</script>

<template>
  <Chart :data="data" x-key="month" :series="series" :height="260" legend tooltip>
    <template #grid>
      <ChartGrid />
    </template>
    <template #axes>
      <ChartAxis position="bottom" />
      <ChartAxis position="left" />
    </template>
  </Chart>
</template>
```

Here is the live result:

<DemoExample
  :demo="chartsLine"
  description="Line chart with revenue and cost series, grid lines, axes, a bottom legend, and hover tooltips."
  locale="en"
  title="Line chart"
/>

## Series

A series defines a visual representation of data on the chart. A series object holds internal state during layout and rendering. Because of this, provide each series object to one `<Chart>` only. Create fresh series definitions for each chart instance.

When data has missing values (`null`, `undefined`) or non-finite numbers (`NaN`, `Infinity`), line marks break cleanly and leave an empty gap. They never drop to zero or draw false connections across gaps.

When `yDomain` is omitted, `yBaseline` controls how the y-axis range is calculated:
- `'auto'` (default): Marks with a zero baseline (bars, areas) include 0 in the scale. Continuous point marks (lines, dots) keep small padding on both ends so points do not clip at the edges.
- `'zero'`': Expands the scale symmetrically around 0. Useful for values that swing positive and negative, such as profit and loss.
- `'data'`: Clamps tightly to the minimum and maximum data values without forcing 0 or adding edge padding.

### Line (`line`)

A line series shows continuous trends over time or across categories.

```ts
declare function line(dataKey: string, options?: LineOptions): SeriesDef
```

| Option | Type | Default | Description |
| :--- | :--- | :--- | :--- |
| `color` | `string` | Auto from theme palette | Line color. |
| `curve` | `'linear' \| 'monotone' \| 'natural' \| 'step'` | `'linear'` | Curve interpolation method. Options are linear (straight segments), monotone cubic spline, natural spline, and step. Keep the default straight segments for measured data, so each value reads as a point joined to the next one; a smoothed curve reads as decoration. |
| `strokeWidth` | `number` | `2` | Line stroke width in pixels. |
| `dots` | `boolean` | `false` | Whether to render solid circular dots at each data point. |
| `label` | `string` | `dataKey` | Human-readable name shown in legends and tooltips. |
| `formatValue` | `ChartValueFormat` | `undefined` | How this series' values read in the tooltip and the hidden data table. It receives each value, empty values included, with the provider locale and calendar; a `null` or `undefined` result reads "No data". |

### Bar (`bar`)

A bar series compares magnitudes across categories or time steps. Bars with the same `group` split the category bandwidth and sit side by side. Bars with the same `stack` stack on top of each other.

```ts
declare function bar(dataKey: string, options?: BarOptions): SeriesDef
```

| Option | Type | Default | Description |
| :--- | :--- | :--- | :--- |
| `color` | `ColorAccessor` | Auto from theme palette | Bar fill color. Accepts a color string or a function `(datum, index) => string`. |
| `opacity` | `number` | `1` | Bar opacity, between 0 and 1. |
| `radius` | `number` | `4` | Corner radius on the bar top in pixels. In stacked bars, only the top segment receives rounded corners. |
| `stack` | `string` | `undefined` | Stack group name. Series sharing a `stack` accumulate upward from the baseline. |
| `group` | `string` | `undefined` | Side-by-side group name. Series sharing a `group` sit next to each other within each category. |
| `label` | `string` | `dataKey` | Human-readable name shown in legends and tooltips. |
| `formatValue` | `ChartValueFormat` | `undefined` | How this series' values read in the tooltip and the hidden data table. It receives each value, empty values included, with the provider locale and calendar; a `null` or `undefined` result reads "No data". |

<DemoExample
  :demo="chartsBar"
  description="Bar chart example: revenue and cost share a group to display side by side for each month."
  locale="en"
  title="Bar chart"
/>

### Area (`area`)

An area series fills the region below a line. It is useful for showing total volume and changing proportions over time. Giving multiple area series the same `stack` name stacks them in order.

```ts
declare function area(dataKey: string, options?: AreaOptions): SeriesDef
```

| Option | Type | Default | Description |
| :--- | :--- | :--- | :--- |
| `color` | `string` | Auto from theme palette | Area fill color. |
| `opacity` | `number` | `0.3` | Area fill opacity. |
| `curve` | `'linear' \| 'monotone' \| 'natural' \| 'step'` | `'linear'` | Curve interpolation algorithm. Straight segments by default, which measured data keeps so each value reads as a point; `'monotone'` and `'natural'` draw smoothed values between the points. |
| `stack` | `string` | `undefined` | Stack group name. Areas sharing a `stack` stack sequentially. |
| `gradient` | `boolean` | `false` | Whether to apply a vertical gradient fill. |
| `stroke` | `boolean` | `true` | Whether to draw a stroke line along the top edge of the area. |
| `label` | `string` | `dataKey` | Human-readable name shown in legends and tooltips. |
| `formatValue` | `ChartValueFormat` | `undefined` | How this series' values read in the tooltip and the hidden data table. It receives each value, empty values included, with the provider locale and calendar; a `null` or `undefined` result reads "No data". |

<DemoExample
  :demo="chartsStackedArea"
  description="Stacked area chart: cost and profit share a stack identifier to show overall totals."
  locale="en"
  title="Stacked area chart"
/>

### Dot (`dot`)

A dot series shows the distribution of discrete data points.

```ts
declare function dot(dataKey: string, options?: DotOptions): SeriesDef
```

| Option | Type | Default | Description |
| :--- | :--- | :--- | :--- |
| `color` | `ColorAccessor` | Auto from theme palette | Dot color. Accepts a color string or a per-point accessor function. |
| `radius` | `number` | `4` | Dot radius in pixels. |
| `opacity` | `number` | `0.8` | Dot opacity. |
| `dodge` | `boolean` | `false` | When multiple points share the same x value, offsets them horizontally to reduce overlap. |
| `label` | `string` | `dataKey` | Human-readable name shown in legends and tooltips. |
| `formatValue` | `ChartValueFormat` | `undefined` | How this series' values read in the tooltip and the hidden data table. It receives each value, empty values included, with the provider locale and calendar; a `null` or `undefined` result reads "No data". |

<DemoExample
  :demo="chartsDot"
  description="Dot chart example: distribution of test scores across sample sizes and control groups."
  locale="en"
  title="Dot chart"
/>

### Band (`band`)

A band series fills a translucent area between an upper and a lower boundary field. It is often used to show forecast confidence intervals. Band marks are annotations, so they do not appear in legends or tooltips.

When a band shows the range of one line, pass `follow(line)` as the band's `series`, such as `band({ series: follow(forecast), upper: 'hi', lower: 'lo' })`, and put the same line definition in the chart's `series`. The band then keeps the line's color, also when the line takes a palette color. The band keeps its own place in `series`, so it can come before its line and paint under it.

```ts
const forecast = line('forecast')
const series = [
  band({ series: follow(forecast), upper: 'hi95', lower: 'lo95', opacity: 0.1 }),
  band({ series: follow(forecast), upper: 'hi80', lower: 'lo80' }),
  forecast,
]
```

```ts
declare function band(options: BandOptions): SeriesDef
```

| Option | Type | Default | Description |
| :--- | :--- | :--- | :--- |
| `upper` | `string` | **Required** | Field name for the upper boundary value. |
| `lower` | `string` | **Required** | Field name for the lower boundary value. |
| `color` | `string` | `'var(--color-accent)'` | Fill color of a standalone band. Not allowed together with `series`. |
| `series` | `FollowedSeries` | `undefined` | The line this band follows, written `follow(line)`. The band paints with that line's color (its explicit color, else its palette color) and takes no palette slot, legend item, tooltip row or table column. If that line is not in the chart's `series`, the band paints with the fallback series color and the chart warns once in development. |
| `opacity` | `number` | `0.15` | Fill opacity for the band area. |

### Reference line (`referenceLine`)

A reference line marks a horizontal or vertical threshold on the chart, or fills a shaded region between two values, such as a target range or an outage window. Reference lines are annotations, so they do not appear in legends or tooltips.

On a numeric x axis, `x` and `x2` take numbers. On a categorical x axis they take category names: a line sits at the category center, and a range from `x` to `x2` covers both categories whole, so ranges on adjacent categories meet. The plot clips what runs past it, and a range entirely outside the plot draws nothing. When `x2` has no position on the x axis, only the line at `x` draws, and a warning shows once in development.

```ts
referenceLine({ y: 100, label: 'Target' })
referenceLine({ x: 'Jun 10', x2: 'Jun 11', label: 'Outage' })
```

```ts
declare function referenceLine(options: ReferenceLineOptions): SeriesDef
```

| Option | Type | Default | Description |
| :--- | :--- | :--- | :--- |
| `y` | `number` | `undefined` | Draws a horizontal line at this y-axis value. |
| `y2` | `number` | `undefined` | Second y-axis value. Providing both `y` and `y2` shades a reference band between them. |
| `x` | `number \| string` | `undefined` | Draws a vertical line at this x: a number on a numeric x axis, or a category name on a categorical x axis. |
| `x2` | `number \| string` | `undefined` | Second x value. Providing both `x` and `x2` shades a band between them, with a dashed edge on each side. On a categorical x axis the band covers both categories whole. Not allowed together with `y` or `y2`. |
| `color` | `string` | `'var(--astryx-color-border-emphasized)'` | Line or band fill color. |
| `strokeWidth` | `number` | `1` | Stroke width in pixels. |
| `strokeDasharray` | `string` | `'6 3'` | Dash pattern string, such as `'4 4'`. |
| `label` | `string` | `undefined` | Text label displayed alongside the line. An x range centers its badge over the visible part, and draws none when the plot is too small for it. |
| `labelPosition` | `'start' \| 'end'` | `'end'` | Label placement: start/end corresponds to left/right for horizontal lines, and bottom/top for vertical lines and x ranges. |
| `bandOpacity` | `number` | `0.1` | Fill opacity for the reference band (active when `y2` or `x2` is set). |

<DemoExample
  :demo="chartsBandReference"
  description="Band and reference line: shaded forecast interval in the background, actual line in the middle, and a dashed target threshold on top."
  locale="en"
  title="Band and reference line"
/>

### Error bar (`errorBar`)

An error bar (whisker) displays value uncertainty. It is usually paired with `bar()` or `dot()`. Boundary fields use absolute values, allowing asymmetric error intervals. If a row lacks an upper or lower bound, the chart skips that point instead of drawing misleading lines to zero. Error bars are annotations, so they do not appear in legends or tooltips.

When error bars show the interval of one bar series, pass `follow(bar)` as the error bar's `series`, such as `errorBar({ series: follow(control), high: 'hi', low: 'lo' })`, and put the same bar definition in the chart's `series`. Each whisker then sits on its own bar, also when bars are grouped or stacked side by side; without it, whiskers sit at the category center.

```ts
declare function errorBar(options: ErrorBarOptions): SeriesDef
```

| Option | Type | Default | Description |
| :--- | :--- | :--- | :--- |
| `high` | `string` | **Required** | Field name for the upper bound (absolute value). |
| `low` | `string` | **Required** | Field name for the lower bound (absolute value). |
| `color` | `string` | `'var(--astryx-color-text-primary)'` | Stroke color. |
| `strokeWidth` | `number` | `1.5` | Stroke width in pixels. |
| `capWidth` | `number` | `8` | Width in pixels of the horizontal end caps. |
| `series` | `FollowedSeries` | `undefined` | The bar these error bars follow, written `follow(bar)`. Each whisker draws at the x of that bar's point for the same row; the bounds stay `high` and `low`, and the color and caps stay the same. If the bar is not in the chart's `series`, the whiskers keep their own x and the chart warns once in development. |

<DemoExample
  :demo="chartsErrorBar"
  description="Error bars: control and test bars sit side by side, and each set of error bars uses follow() to draw on its own bar, showing group means with 95% confidence intervals."
  locale="en"
  title="Error bars"
/>

### Trend line (`trendLine`)

A trend line is an annotation drawn through one value per data row, such as a fitted trend, a moving average, a forecast or a target path. You compute the values in your data; the chart draws them like `line()` does, dashed by default, and leaves them out of the tooltip, the legend, the palette and the hidden data table.

```ts
declare function trendLine(dataKey: string, options?: TrendLineOptions): SeriesDef
```

Its finite values take part in the automatic y domain like other series values; set `yDomain` on the chart to keep an exact scale. A forecast needs data rows for its future x values. Unlike `line()`, the line joins across a missing or non-finite value, because on an annotation a missing row states no value; draw two marks where a visible gap matters. Rows join in data order, so sort scatter data by x first. State what the trend shows in the chart's `subtitle` or in visible text beside the chart (the subtitle is the chart's accessible description), and give exact values a reader needs, such as a forecast, outside the chart, because the mark exposes none.

| Option | Type | Default | Description |
| :--- | :--- | :--- | :--- |
| `color` | `string` | `'var(--astryx-color-text-secondary)'` | Stroke and label color. |
| `curve` | `'linear' \| 'monotone' \| 'natural' \| 'step'` | `'linear'` | How points join, as on `line()`. |
| `strokeWidth` | `number` | `1.5` | Stroke width in pixels. |
| `strokeDasharray` | `string` | `'6 3'` | Dash pattern. |
| `label` | `string` | `undefined` | Text of a badge at the last visible point of the line. The badge width is estimated from the character count; the badge is left out when the plot is too small for it. |

<DemoExample
  :demo="chartsTrendLine"
  description="Dots with a trend line: the dashed line is the linear trend of the scores with a Trend label, over a pilot period shaded with referenceLine x and x2."
  locale="en"
  title="Trend line"
/>

### Candlestick (`candlestick`)

A candlestick series displays open, high, low, and close prices over time, commonly used in financial charts.

```ts
declare function candlestick(options: CandlestickOptions): SeriesDef
```

| Option | Type | Default | Description |
| :--- | :--- | :--- | :--- |
| `open` | `string` | **Required** | Field name for the open price. |
| `high` | `string` | **Required** | Field name for the high price. |
| `low` | `string` | **Required** | Field name for the low price. |
| `close` | `string` | **Required** | Field name for the close price. |
| `upColor` | `string` | `'var(--astryx-color-success)'` | Color for up candles, where close is greater than or equal to open. |
| `downColor` | `string` | `'var(--astryx-color-error)'` | Color for down candles, where close is lower than open. |
| `formatValue` | `ChartValueFormat` | `undefined` | How this series' values read in the tooltip and the hidden data table. It receives each value, empty values included, with the provider locale and calendar; a `null` or `undefined` result reads "No data". |

<DemoExample
  :demo="chartsCandlestick"
  description="Candlestick chart: displays daily price movements for a stock or commodity over a week."
  locale="en"
  title="Candlestick"
/>

## Axes, grid, legend, tooltip

Supporting chart elements are provided as individual components. You can combine and configure them independently. Setting `legend` or `tooltip` to `true` on `<Chart>` enables their defaults. Pass an object to customize position and layout.

### Axes (`ChartAxis`)

Axes render along chart edges to display ticks and label text. Category axes plan label layout deterministically across four edges: horizontal axes try single-line, word-boundary wrap, truncation, rotation (45°–90°), and thinning, while side axes never rotate; shortened labels reveal full text on hover or tap. Continuous axes keep single-line auto-thinning behavior.

| Prop | Type | Default | Description |
| :--- | :--- | :--- | :--- |
| `position` | `'top' \| 'right' \| 'bottom' \| 'left'` | **Required** | Edge to place the axis on. |
| `tickCount` | `number` | `5` | Desired number of ticks. d3 uses this as a hint to find clean intervals. |
| `maxTicks` | `number` | `undefined` | Maximum number of tick labels to render. Excess ticks are thinned at uniform intervals; the first and last labels stay. Leave it unset to thin labels to fit the axis width. A set value wins over that fit, so its labels can overlap on a narrow chart. |
| `formatTick` | `ChartValueFormat` | `undefined` | Formats each retained tick. It receives the tick value, the provider locale, and the calendar the provider resolves, so a built-in formatter such as `compactNumber` needs no wrapper. When omitted, or when it returns `null` or `undefined`, a continuous tick shows `String(value)`, the same default text as the tooltip and the data table (a year reads `2019`, a negative value `-20000`), and a band tick shows its category string. `truncate` applies to the returned text. |
| `tickFormat` | `(value: unknown) => string \| null \| undefined` | `undefined` | Deprecated old name that receives only the value. `formatTick` wins when both are set. |
| `truncate` | `number` | `undefined` | Maximum characters for tick labels before truncating with an ellipsis. On category axes, hover or tap shows the text before truncation in full. |
| `maxLabelLines` | `number` | `2` | Maximum wrapped lines for a category label before truncating with an ellipsis. Wraps at word boundaries only and respects the chart's edge room cap. Non-positive or non-integer values fall back to `2`. Continuous axes stay single-line. |
| `animated` | `boolean` | `true` | Whether to smoothly animate tick transitions when positions change. |
| `showAxisLine` | `boolean` | `true` on bottom axis only | Whether to render the axis baseline. If `showTicks` is true, the baseline is always drawn regardless of position. |
| `showTicks` | `boolean` | `false` | Whether to draw short perpendicular tick lines at each step. |

### Grid (`ChartGrid`)

Grid lines render behind series elements to help align values visually.

| Prop | Type | Default | Description |
| :--- | :--- | :--- | :--- |
| `horizontal` | `boolean` | `true` | Whether to draw horizontal grid lines. |
| `vertical` | `boolean` | `false` | Whether to draw vertical grid lines. |
| `tickCount` | `number` | `5` | Approximate number of grid lines. Matching this with `<ChartAxis>` aligns grid lines with axis ticks. |

### Legend (`ChartLegend`)

A legend lists series names alongside their representative colors. Setting `legend` on `<Chart>` shows the legend (off by default), or use the `<ChartLegend>` component directly.

| Prop | Type | Default | Description |
| :--- | :--- | :--- | :--- |
| `items` | `LegendItem[]` | `[]` | Explicit array of legend items. Inferred automatically from series when omitted. |
| `position` | `'top' \| 'bottom' \| 'start' \| 'end'` | `'bottom'` | Docking side relative to the chart canvas. `start` and `end` follow reading direction. |
| `alignment` | `'start' \| 'center' \| 'end'` | `'start'` | Alignment of items along the docked edge. |

### Tooltip (`ChartTooltip`)

A tooltip displays details for the data row under the pointer: the x value as its heading and the series values in its rows. The heading uses the chart's `formatXValue` and each row uses its own series' `formatValue`; without a format, a `null` or `undefined` value reads as the translated "No data" and other values read as `String(value)`. A format that returns `null` or `undefined` also reads "No data", and a returned string, the empty string included, reads as given. When the chart draws more than one primary series, every row shows its series label, also when only one row resolves at the hovered x; a primary series that reads no data key adds no row.

```ts
const series = [
  line('revenue', { label: 'Revenue', formatValue: currency('$') }),
  line('conversion', { label: 'Conversion', formatValue: percent }),
]
// <Chart :series="series" :format-x-value="shortDate" tooltip />
```

| Prop | Type | Default | Description |
| :--- | :--- | :--- | :--- |
| `series` | `readonly SeriesDef[]` | Injected by Chart | Series definitions. When using `<ChartTooltip>` directly, pass the same `series` array. |
| `hoverIndicator` | `boolean` | `true` | Whether to draw hover indicators. Bars highlight the active column, while lines, areas, and dots draw a vertical rule. |
| `showHoverDots` | `boolean` | `true` | Whether to highlight active data points with dots (skipped automatically on bars). |
| `placement` | `'auto' \| 'right' \| 'left' \| 'top'` | `'auto'` | Card placement relative to the active point. `auto` defaults to the right and flips left when room runs out. |

### Swatch (`ChartSwatch`)

A swatch renders a small color marker representing a series, useful inside legends or custom tooltips.

| Prop | Type | Default | Description |
| :--- | :--- | :--- | :--- |
| `color` | `string` | **Required** | Fill color value. |
| `variant` | `'square' \| 'line'` | `'square'` | Swatch shape. `square` renders a small square (for bars); `line` renders a short horizontal line (for lines and areas). |

### Custom tooltip content

When the default tooltip layout is not enough, customize the card content through the `#tooltip` slot on `<Chart>`. The slot exposes the raw active `xValue` and row details in `rows`; each row carries its raw `value` and `formattedValue`, the text the default card shows. With custom content the chart does not run `formatXValue` for the heading:

```vue
<template>
  <Chart :data="monthly" x-key="month" :series="series" tooltip>
    <template #tooltip="{ xValue, rows }">
      <div class="my-custom-tooltip">
        <strong>{{ xValue }}</strong>
        <div v-for="row in asRows(rows)" :key="row.key">
          <ChartSwatch :color="row.color" variant="line" />
          {{ row.label }}: {{ money(row.value) }}
        </div>
      </div>
    </template>
  </Chart>
</template>
```

<DemoExample
  :demo="chartsCustomTooltip"
  description="Custom tooltip: uses the #tooltip slot to read active data and render a custom layout."
  locale="en"
  title="Custom tooltip"
/>

## Colors

When a series does not set an explicit color, the chart assigns one automatically in order from the active theme palette.

All chart colors use CSS variables underneath. When switching themes or toggling dark mode, chart colors update automatically without re-rendering the SVG tree.

To inspect or use the current chart palette programmatically, call `useChartColors()`. It returns a shared object across the package:

- `categorical(n: number)`: Returns an array of `n` categorical colors. If `n` exceeds palette size, colors cycle.
- `sequential`: Sequential color scale helper supporting nine hues (`blue`, `shamrock`, `orange`, `pink`, `purple`, `red`, `teal`, `yellow`, `gray`). Passing a count `n` returns a gradient color array.
- `diverging`: Two-pole diverging palette helper. Provides `positiveNegative`, `coldHot`, and `custom` (custom hues on each pole).
- `semantic`: Semantic status colors, containing `positive`, `negative`, `warning`, and `neutral`.
- `structural`: Structural colors for chart framing, containing `axis`, `grid`, `tick`, and `label`.
- `alpha(color: string, opacity: number)`: Generates a color with an alpha channel for a given opacity. CSS variables use `color-mix()` automatically.

## Formatting functions

The library includes formatting helpers for common chart values. Each one is a `ChartValueFormat`: it receives a value, a locale and a calendar, and returns text, or `null` or `undefined` to ask for the chart's default text. They assign to `ChartValueFormat` without a wrapper. Formatting functions follow a safe fallback rule: if an input is `NaN`, `Infinity`, or cannot be parsed, the function returns the original string as-is instead of printing errors or throwing exceptions. Number formatters treat `null`, `undefined`, booleans, and whitespace-only strings as missing (`undefined`), and strip the minus sign when a negative number rounds to zero.

- `compactNumber(value, locale)`: Abbreviates large numbers. For example, `1200` becomes "1.2K", `1500000` becomes "1.5M", and `1e12` becomes "1T".
- `fullNumber(options?)`: Creates a formatter that writes the whole number with the locale's digit grouping instead of compact form, such as "1,234,567" or "1,234.5". The fraction is rounded to at most three digits unless `minimumFractionDigits` or `maximumFractionDigits` say otherwise; options `Intl` rejects throw a `RangeError` at the `fullNumber()` call.
- `currency(symbol?, localeOrOptions?)`: Creates a currency formatter. For example, `currency('$')` can be passed to `ChartAxis`'s `formatTick`. Values over 1,000 are automatically abbreviated (such as "$1.5K"). Pass `{ compact: false, minimumFractionDigits?, maximumFractionDigits? }` to format full grouped amounts with fraction validation; the legacy locale second argument remains supported and wins over call-time locale.
- `percent(value, locale)`: Formats a decimal ratio as a percentage. For example, `0.45` becomes "45%" and `0.005` becomes "0.5%".
- `shortDate(value, locale, calendar?)`: Formats dates as a short month and day. For example, "Jan 5". Dates are Gregorian unless you pass an `Intl` calendar such as `'persian'`.
- `monthYear(value, locale, calendar?)`: Formats dates as month and year. For example, "Jan 2024". Takes the same optional calendar.
- `formatList(values, locale)`: Formats a list of words into a natural language string according to locale rules, such as "A, B, and C".

## Reduce large line datasets

`m4Reduce` groups points by horizontal pixel width and keeps the first, last, minimum, and maximum point in each bucket. It reduces line-rendering work while preserving peaks and valleys that remain visible at the target resolution.

```ts
import { m4Reduce } from '@astryx-vue/charts'

const reduced = m4Reduce(rawData, chartWidth, xDomain)
```

Input data must be sorted by `x` in ascending order. `width` is the positive chart width in pixels, and the output contains at most `4 × ceil(width)` points. When provided, `xDomain` should match the chart's x-axis range. Points outside that range join the nearest edge bucket. The function does not mutate input points and returns the original array when the dataset is already small enough.

| Parameter | Type | Description |
| --- | --- | --- |
| `data` | `M4Point[]` | `{ x, y }` points sorted by x in ascending order. |
| `width` | `number` | Positive pixel width used to create buckets. |
| `xDomain` | `[number, number]` | Optional x-axis range. Defaults to the first and last x values in the data. |

<DemoExample :demo="chartsM4" description="A line chart comparing 12,000 original points with the M4 reduction while preserving the same major peaks and valleys." locale="en" title="M4 line reduction" />

## Radial charts

`RadialChart` uses a dedicated radial coordinate space. Provide `axes` for a radar chart, or provide `valueKey` without `axes` for a pie or donut chart. Grids, areas, slices, and tooltips share the same center, radii, and angle calculations.

| RadialChart prop | Type | Default | Description |
| --- | --- | --- | --- |
| `data` | `Record<string, unknown>[]` | **Required** | Series rows for radar mode or slice rows for pie mode. |
| `width` / `height` | `number` | `0` / `400` | Container width is measured in the browser. Pass `width` explicitly for SSR. |
| `axes` | `string[]` | `undefined` | Radar axis fields. Providing this selects radar mode. |
| `valueKey` | `string` | `undefined` | Numeric slice field. Non-finite and negative values count as zero. |
| `labelKey` | `string` | `undefined` | Slice label field. |
| `innerRadius` | `number` | `0` | Inner radius as a fraction of the outer radius. For example, `0.6` creates a donut. |
| `padAngle` | `number` | `0.02` | Angular gap between adjacent slices. |
| `interactive` | `boolean` | `false` | Turns on touch for the tooltip (tap to show, drag to scrub, lift to dismiss) and stops the page scrolling while a finger drags. When off, touch is left to the page and `pan-y` stays available; mouse hover works either way. |
| `label` | `string` | Derived from the mode | Accessible SVG name. |

### Radar charts

`RadialGrid` draws concentric polygons and axis lines, `RadialArea` draws one data row, and `RadialAxis` draws axis labels. `RadialArea.dataKey` matches any string field value in a row and falls back to the first row when no match exists.

```vue
<RadialChart :data="data" :axes="['speed', 'handling']" :height="360">
  <RadialGrid :rings="5" />
  <RadialArea data-key="Model A" :color="colors[0]" dots />
  <RadialAxis />
  <RadialTooltip />
</RadialChart>
```

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `RadialGrid.rings` | `number` | `5` | Number of concentric grid rings. |
| `RadialAxis.labelOffset` | `number` | `16` | Distance between labels and the outer ring. |
| `RadialArea.dataKey` | `string` | **Required** | Identifier of the data row to draw. |
| `RadialArea.color` | `string` | **Required** | Fill and stroke color. |
| `RadialArea.opacity` | `number` | `0.2` | Fill opacity. |
| `RadialArea.strokeWidth` | `number` | `2` | Polygon stroke width. |
| `RadialArea.dots` / `dotRadius` | `boolean` / `number` | `false` / `4` | Vertex visibility and dot radius. |

<DemoExample :demo="chartsRadialSpider" description="A five-axis radar chart with two series, grid rings, vertex dots, labels, and hover tooltips." locale="en" title="Radar chart" />

### Pie and donut charts

`RadialSlice` draws slices from `valueKey` proportions. A positive `innerRadius` creates the donut hole. `cornerRadius` draws real rounded arc geometry. Use `labels` and `labelThreshold` to control percentage labels.

```vue
<RadialChart :data="data" value-key="revenue" label-key="region" :inner-radius="0.6">
  <RadialSlice :colors="colors" :corner-radius="4" />
  <RadialTooltip />
</RadialChart>
```

| RadialSlice prop | Type | Default | Description |
| --- | --- | --- | --- |
| `colors` | `string[]` | **Required** | Slice colors, cycled in data order. |
| `cornerRadius` | `number` | `0` | Corner radius for the inner and outer arc edges. |
| `labels` | `boolean` | `true` | Whether to show percentage labels. |
| `labelThreshold` | `number` | `5` | Minimum percentage required for a visible label. |

<DemoExample :demo="chartsRadialPie" description="Regional revenue donut with an inner hole, rounded corners, percentage labels, and hover highlighting." locale="en" title="Donut chart" />

### Radial tooltips

`RadialTooltip` hit-tests slices by radius and angle in pie mode. In radar mode, it shows the nearest axis and the highest series value on that axis. It supports mouse hover; touch tapping and dragging work when the chart's `interactive` is on. `highlight` draws and offsets the active slice outline; `highlightOffset` controls the offset distance.

Use the default slot for custom content. It receives `label`, `value`, `percentage`, and `index`:

```vue
<RadialTooltip>
  <template #default="{ label, value, percentage }">
    <strong>{{ label }}</strong>
    {{ value }} · {{ Math.round((percentage ?? 0) * 100) }}%
  </template>
</RadialTooltip>
```

## Sankey charts

`SankeyChart` represents flow between nodes with ribbons whose width follows the value. Omit `columns` to infer columns from link direction, or provide string arrays and rich `{ ids, label }` definitions.

A node's `value` is the total flow through that node. Derive node totals and link values from the same business data so incoming flow, outgoing flow and node totals stay consistent.

```vue
<SankeyChart :nodes="nodes" :links="links" :columns="columns" :min-column-width="180" label="Visitor activation flow">
  <SankeyGrid />
  <SankeyLink color="gradient" :opacity="0.72" />
  <SankeyNode />
  <SankeyLabel />
</SankeyChart>
```

| SankeyChart prop | Type | Default | Description |
| --- | --- | --- | --- |
| `nodes` | `SankeyNodeDatum[]` | **Required** | Node `id`, `label`, total `value`, and optional OKLCH `color`. |
| `links` | `SankeyLinkDatum[]` | **Required** | Flow values between source and target node IDs. |
| `columns` | `SankeyColumn[]` | Inferred | A mixed array of ID arrays or `{ ids, label }` definitions. |
| `width` / `height` | `number` | `0` / `320` | Container width is measured in the browser; pass `width` explicitly for SSR. |
| `nodeWidth` / `nodeGap` | `number` | `20` / `14` | Node bar width and vertical gap within a column. |
| `nodeColor` | `string` | `undefined` | One CSS color for every node; labels adapt their contrast color. |
| `minColumnWidth` | `number` | `160` | Minimum column width. Narrow containers scroll horizontally in a keyboard-focusable region. |
| `label` | `string` | Localized | Accessible name for the SVG and scroll region. |

### Links, nodes, and labels

`SankeyLink` defaults to a source-to-target gradient. `color` also accepts `'source'`, `'target'`, any CSS color, or `{ gradient: number }` with a bias from 0 to 1. `tension` controls the bezier curve; `0` produces straight ribbons. Gradient IDs are scoped per chart, so multiple charts do not reference each other's definitions.

`SankeyNode` provides a `glow` toggle. `SankeyLabel` chooses rotated on-bar or beside-bar labels from node height; last-column labels anchor left to avoid clipping. Use `formatValue` for custom values and `showPercent` for downstream percentages. Percentages use the largest column total as 100%.

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `SankeyGrid.dashArray` | `string` | `'4 4'` | Column grid dash pattern. |
| `SankeyGrid.color` / `opacity` | `string` / `number` | Theme border / `0.3` | Grid color and opacity. |
| `SankeyGrid.showHeaders` | `boolean` | `true` | Show labels from rich column definitions. |
| `SankeyLink.color` | `SankeyLinkColor` | `'gradient'` | Gradient, source, target, or flat color mode. |
| `SankeyLink.opacity` / `tension` | `number` | `0.7` / `0.5` | Ribbon opacity and curve tension. |
| `SankeyNode.glow` | `boolean` | `true` | Draw the node glow. |
| `SankeyLabel.showPercent` | `boolean` | `true` | Show percentages for downstream nodes. |
| `SankeyLabel.formatValue` | `(value: number) => string` | Compact number | Custom label value formatter. |

For up to 100 links, the chart also renders a visually hidden From/To/Value table for screen readers.

<DemoExample :demo="chartsSankey" description="Three columns of visitor flow with gradient ribbons, node labels and headers; narrow screens scroll horizontally." locale="en" title="Sankey chart" />

## Three-dimensional SVG charts

`ThreeDChart` normalizes x/y/z data, projects it into two-dimensional SVG, and paints marks in depth order. WebGL is not required. With `interactive`, drag to rotate the camera; when focused, arrow keys rotate by 10° and elevation is clamped from -89° to 89°.

```vue
<ThreeDChart :data="data" x-key="x" y-key="y" z-key="z" interactive>
  <ThreeDGrid />
  <ThreeDAxis />
  <ThreeDScatter color="var(--astryx-color-data-1)" />
</ThreeDChart>
```

| ThreeDChart prop | Type | Default | Description |
| --- | --- | --- | --- |
| `data` | `Record<string, unknown>[]` | **Required** | 3D rows; marks skip rows containing non-finite values. |
| `xKey` / `yKey` / `zKey` | `string` | **Required** | Field names for the three dimensions; y is height. |
| `xDomain` / `yDomain` / `zDomain` | `[number, number]` | Data extent | Optional explicit numeric domains. |
| `width` / `height` | `number` | `0` / `400` | Container width is measured in the browser; pass `width` explicitly for SSR. |
| `azimuth` / `elevation` | `number` | `35` / `25` | Initial camera angles in degrees. |
| `interactive` | `boolean` | `false` | Enable pointer drag and arrow-key rotation, including touch pointer capture. |
| `autoRotate` | `number` | `0` | Azimuth increment per frame; pauses on hover/focus and stops under reduced motion. |
| `label` | `string` | From fields | Accessible SVG name. |

Auto-rotation updates about every 50ms and scales by elapsed time. The SVG is focusable when interaction or auto-rotation is enabled. Arrow keys do not move the camera when only auto-rotation is enabled.

### Three-dimensional marks

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `ThreeDScatter.color` | `string` | **Required** | Point color; radius and opacity vary with depth. |
| `ThreeDScatter.radius` / `opacity` | `number` | `4` / `0.85` | Base point radius and opacity. |
| `ThreeDBar.color` | `string` | **Required** | Fill and stroke for all three bar faces. |
| `ThreeDBar.barWidth` / `barDepth` | `number` | `0.06` / `0.06` | Width and depth in normalized coordinates, not pixels. |
| `ThreeDGrid.divisions` | `number` | `5` | Floor divisions along both x and z. |
| `ThreeDAxis.labels` | `boolean` | `true` | Show field and domain labels. |
| `ThreeDSurface.colorRange` | `string[]` | **Required** | Low-to-high height color ramp. |
| `ThreeDSurface.opacity` | `number` | `0.8` | Surface fill opacity. |
| `ThreeDSurface.wireframe` | `boolean` | `false` | Draw outlines without face fills. |

`ThreeDSurface` expects a complete x/z grid. Faces with missing cells or invalid points are skipped. All three examples support drag and arrow-key rotation.

<DemoExample :demo="chartsThreeDScatter" description="Three 3D clusters with a floor grid and axes, supporting drag and arrow-key rotation." locale="en" title="3D scatter" />

<DemoExample :demo="chartsThreeDBar" description="3D bars with distinct top, front and side shading." locale="en" title="3D bars" />

<DemoExample :demo="chartsThreeDSurface" description="A continuous wave surface colored by height, with guards against missing or invalid cells." locale="en" title="3D surface" />

`ThreeDScatterGL` and other GL/WebGL marks are not included in this package.

## Brush selection

Place `<ChartBrush>` in the `<Chart>` `interactions` slot to let users drag a selection over the plot. `mode="x"` selects a horizontal range, useful for time windows; `mode="xy"` selects a rectangle, useful for scatter plots.

```vue
<Chart :data="data" x-key="x" :series="series">
  <template #interactions>
    <ChartBrush @brush="onBrush" @clear="clearSelection" />
  </template>
</Chart>
```

The `brush` event receives `(range, data)`. `range.x` is the `[min, max]` interval in data coordinates, with `range.y` also present in xy mode; `data` contains the original rows inside the selection. `clear` is a click that did not become a drag.

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `mode` | `'x' \| 'xy'` | `'x'` | Horizontal or rectangular selection. |
| `color` | `string` | `var(--astryx-color-accent)` | Selection color. |
| `opacity` | `number` | `0.15` | Selection fill opacity. |

<DemoExample :demo="chartsBrush" description="Drag a range and inspect the returned interval and matching rows." locale="en" title="Brush data" />

## Select data points

Place `<ChartSelect>` in the `interactions` slot to let users click or tap the nearest data point. Pointer positions more than 30 pixels from every point do not trigger a selection.

`selected` is controlled by the caller and contains data row indices. A regular click selects only the current point. Shift-click or Meta-click toggles that point while preserving the other selected rows.

```vue
<Chart :data="data" x-key="month" :series="series">
  <template #interactions>
    <ChartSelect :selected="selected" @selection-change="selected = $event" />
  </template>
</Chart>
```

The `select` event receives `(datum, index)`; `selection-change` receives the new index array. Selection rings use the chart's resolved point positions and support numeric and categorical x axes.

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `selected` | `number[]` | `[]` | Selected data row indices. |
| `color` | `string` | `var(--astryx-color-accent)` | Selection ring color. |
| `radius` | `number` | `6` | Selection ring radius. |

<DemoExample :demo="chartsSelect" description="Click a data point, or use Shift or Meta to toggle multiple points." locale="en" title="Select data points" />

## Zoom and pan

Place `<ChartZoom>` in the `interactions` slot to let users zoom with the wheel or a pinch gesture and drag to pan. The top-right toolbar provides zoom in, zoom out, and reset buttons; set `toolbar="false"` to hide it. A wheel over the chart zooms it without scrolling the page; a sideways-only wheel still scrolls the page.

Zoom updates controlled domains through events rather than changing the `<Chart>` internal state:

```vue
<Chart :data="data" x-key="x" :series="series" :x-domain="xDomain" :y-domain="yDomain">
  <template #interactions>
    <ChartZoom @x-domain-change="xDomain = $event" @y-domain-change="yDomain = $event" />
  </template>
</Chart>
```

Reset restores the initial domains captured when ChartZoom mounts. A categorical x axis does not participate in numeric zoom or pan. Use `xOnly` or `yOnly` to operate on one axis.

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `zoomSpeed` | `number` | `0.1` | Zoom speed per wheel tick. |
| `xOnly` | `boolean` | `false` | Operate only on the x axis. |
| `yOnly` | `boolean` | `false` | Operate only on the y axis. |
| `toolbar` | `false \| 'top-right' \| 'top-left' \| 'bottom-right' \| 'bottom-left'` | `'top-right'` | Toolbar position or hidden. |

<DemoExample :demo="chartsZoom" description="Use the wheel, pinch, drag, and toolbar to adjust the chart range." locale="en" title="Zoom and pan" />

## Streaming data ranges

`useChartRange` manages controlled x/y domains for continuously appended data. Each `push(x, y)` synchronously updates the ranges. Read them with `.value` inside `<script setup>`; template usage unwraps them automatically.

```ts
const { xDomain, yDomain, push, reset } = useChartRange({
  xWindow: 300,
  yPadding: 0.1,
})

push(nextX, value)
```

```vue
<Chart :data="data" x-key="x" :series="series" :x-domain="xDomain" :y-domain="yDomain" />
```

During warmup, the x domain expands as `[0, max(x, 1)]`. Once `xWindow` is reached, it slides as `[x - xWindow, x]`. By default, y tracks the historical minimum and maximum values observed by the composable. It does not shrink when old points leave the x window. `reset()` clears that history and restores the initial ranges.

| Option | Type | Default | Description |
| --- | --- | --- | --- |
| `xWindow` | `number` | **Required** | Width of the sliding x window. |
| `yDomain` | `[number, number]` | `undefined` | Fixed y domain. Providing it disables automatic tracking. |
| `yPadding` | `number` | `0.1` | Padding ratio added above and below the automatic y range. |
| `yCenter` | `boolean` | `false` | Expands the automatic y domain symmetrically around zero. |

<DemoExample :demo="chartsRange" description="Start and pause streaming or reset the chart to inspect controlled x/y domain changes." locale="en" title="Streaming data ranges" />

## Accessibility

Charts include built-in accessibility features so screen reader users can understand chart content:

- The root element has a `role="img"` attribute.
- The chart's accessible name prioritizes the `title` prop. When `title` is omitted, the component builds a semantic description from primary series and the x-axis field (such as "Monthly Revenue and Cost trend"). If only annotations are present, it falls back to "Chart".
- The `subtitle` prop maps to the chart's accessible description.
- When total data cells (data rows × data columns) do not exceed 100 (`MAX_TABLE_POINTS`), the chart generates a visually hidden data table using `VisuallyHidden`. Screen readers can read exact values row by row. Above 100 cells, a visually hidden per-column summary replaces the table: for each column, it states the number of points, the lowest and highest values with where they first occur, and the number of missing values (columns with no finite values omit the extremes). Individual values are no longer exposed as text, so provide a nearby data view when readers need them. Row headers and extreme positions use `formatXValue`, and cells and extreme values use the `formatValue` of the first primary series reading that column, so text matches the tooltip. Without a format, a `null` or `undefined` value reads as the translated "No data"; other values read as `String(value)`, and an empty string stays blank.
- Visual tokens: `ChartAxis` lines and tick marks use `--astryx-color-border-emphasized` and `--astryx-border-width`; `ChartGrid` lines use `--astryx-color-border` and `--astryx-border-width`; the `ChartTooltip` card uses `--astryx-color-background-surface`, `--astryx-spacing-3` block padding, and gap `2` between title and rows; `ChartLegend` uses gap `1` between swatch and label and gap `3` between items in both orientations; square `ChartSwatch` chips read `var(--astryx-radius-data-key, 2px)`.

## Server-side rendering

During server-side rendering (SSR), no browser DOM exists, so the component cannot measure parent container width in pixels.

When rendering on the server, pass an explicit `width` prop on `<Chart>`. This allows the server to compute scales and render complete SVG paths and rectangles into HTML. After client-side hydration, once the browser measures the real container width, the chart takes over and responds to container resize events.

## Not supported yet

To stay lightweight and focused, the package currently leaves out:
- Four WebGL-based series marks for very large datasets (such as `dotGL`) are not yet included.
- The Nuxt module does not yet include auto-import switches for `@astryx-vue/charts`. Import components manually when using Nuxt.
