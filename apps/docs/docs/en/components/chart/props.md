---
layout: component-docs
title: Chart
outline: false
footer: false
---

## `<Chart>` props and slots

`<Chart>` is the root container. It measures container dimensions, builds coordinate scales, calculates geometry positions, and renders the SVG tree.

### Props

| Name | Type | Default | Description |
| :--- | :--- | :--- | :--- |
| `data` | `Record<string, unknown>[]` | **Required** | Rows of data to render. Each row contains an x-axis field and one or more series fields. |
| `xKey` | `string` | **Required** | Field name used as the x value across all series. |
| `series` | `SeriesDef[]` | **Required** | Array of series definitions, rendered in order on a shared coordinate system. |
| `height` | `number` | `300` | Chart height in CSS pixels. Non-finite values and negative numbers are treated as 0. |
| `width` | `number` | `0` | Chart width in CSS pixels. Ignored after the browser first measures the container. Used during server-side rendering when no DOM container exists. |
| `margin` | `Partial<ChartMargin>` | `{ top: 24, right: 24, bottom: 32, left: 48 }` | Base margin overrides for the plotting area. Edges with an axis title reserve extra space outside this base margin. |
| `yBaseline` | `'auto' \| 'zero' \| 'data'` | `'auto'` | How to determine the y-axis domain when `yDomain` is not set. |
| `yDomain` | `[number, number]` | `undefined` | Explicit y-axis range `[min, max]`. When set, this range is used directly without baseline adjustments or edge padding. |
| `formatXValue` | `ChartValueFormat` | `undefined` | How the value under `xKey` reads in the tooltip heading, the hidden data table's row headers, and extreme positions in the per-column summary above 100 cells. It receives each x value, empty values included, with the provider locale and calendar; a `null` or `undefined` result reads "No data". Without it, a present x value reads `String(value)`. Child components read it from the chart context. |
| `xDomain` | `[number, number]` | `undefined` | Explicit range `[min, max]` for numeric x-axes. Stays active even when `data` is empty, keeping streaming windows stable. Ignored on categorical band axes. |
| `legend` | `boolean \| ChartLegendConfig` | `false` | Whether to show the legend derived from series, or a configuration object to adjust position and alignment. |
| `tooltip` | `boolean \| ChartTooltipConfig` | `false` | Whether to show grouped hover tooltips. |
| `title` | `string` | `undefined` | Chart title, used as the SVG accessible name. |
| `subtitle` | `string` | `undefined` | Supporting text below the title, used as the first segment of the SVG accessible description. |
| `bottomAxisTitle` | `string` | `undefined` | Title centered below the plot outside the base bottom margin. Truncates visually with a hover/tap full-text tooltip when space is tight; the hidden SVG description keeps the full localized text after `subtitle`. Empty strings add no title. |
| `leftAxisTitle` | `string` | `undefined` | Title rotated to read bottom-to-top outside the base left margin. Truncates visually with a hover/tap full-text tooltip when space is tight; the hidden SVG description keeps the full localized text after `bottomAxisTitle`. Empty strings add no title. |

### Slots

| Name | Bindings | Description |
| :--- | :--- | :--- |
| `grid` | None | Background grid rendered behind series, usually containing `<ChartGrid />`. |
| `axes` | None | Axes rendered behind series, usually containing one or more `<ChartAxis />` components. |
| `interactions` | None | Custom interaction layer rendered above the pointer capture surface. |
| `tooltip` | `{ xValue: unknown, rows: unknown[] }` | Custom tooltip slot. `xValue` is the active x value under the pointer. `rows` is the list of series data items for that row. |
| `default` | None | Extra content rendered after the built-in tooltip layer. |
