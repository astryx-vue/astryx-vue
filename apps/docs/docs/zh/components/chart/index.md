---
layout: component-docs
title: 图表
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

## 概述

`@astryx-vue/charts` 使用 d3 计算比例尺和图形路径，再由 Vue 渲染 SVG。每个图表由一个 `<Chart>` 画布和一个或多个系列组成；系列可以是折线、柱状、面积或其他数据标记。

## 安装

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

`@astryx-vue/charts` 依赖同级的 `@astryx-vue/core` 和 `vue`，请确保项目中已经安装了它们。

图表内置了基础样式。你可以在入口文件引入完整样式文件：

```ts
import '@astryx-vue/charts/charts.css'
```

如果你想按需加载样式，也可以只引入 `@astryx-vue/charts/styles/` 目录下的某一个样式文件（例如 `chart.css`、`chart-axis.css`、`chart-grid.css`、`chart-legend.css`、`chart-tooltip.css` 或 `chart-swatch.css`）。

## 第一张图

画一张图最少需要给 `<Chart>` 传三个必填属性：
- `data`：要展示的数据数组，每一项是一行对象。
- `xKey`：指定每行对象中哪个字段当作横坐标（x 轴）。
- `series`：标记系列数组，用 `line()`、`bar()` 等函数生成。

下面是一段最短的可运行折线图代码：

```vue
<script setup lang="ts">
import { Chart, ChartAxis, ChartGrid, line } from '@astryx-vue/charts'

// 1. 准备数据
const data = [
  { month: '1月', revenue: 100, cost: 60 },
  { month: '2月', revenue: 150, cost: 80 },
  { month: '3月', revenue: 120, cost: 70 },
]

// 2. 定义系列：画两条线，一条读 revenue，一条读 cost
const series = [
  line('revenue', { label: '收入' }),
  line('cost', { label: '成本' }),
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

实际运行效果如下：

<DemoExample
  :demo="chartsLine"
  description="包含收入与成本两条折线，带有网格、坐标轴、底部图例以及鼠标悬停提示框。"
  locale="zh"
  title="折线图"
/>

## 系列

系列代表图表上展示的具体数据图形。同一个系列对象在布局和渲染时会被写入内部状态，所以同一个系列对象只能提供给一个 `<Chart>` 使用，每张图都要重新创建一份。

如果数据中存在缺失值（`null`、`undefined`）或非有限数字（`NaN`、`Infinity`），折线会自然断开形成空洞，不会强行掉到 0 基线上画出一条错误虚假的连线。

在不设置显式 `yDomain` 时，y 轴的范围由 `yBaseline` 决定：
- `'auto'`（默认）：带零基线的标记（柱状图、面积图）会把 0 算进坐标范围；只有离散连续点的图表（折线图、散点图等）会在上下两侧保留一点余量，防止数据点贴在画布边缘。
- `'zero'`：以 0 为中心对称展开坐标轴，适合展示正负波动数据（比如盈利与亏损）。
- `'data'`：紧贴实际数据的最大值与最小值，不强制包含 0，也不留任何边缘余量。

### 折线（line）

折线用于展示数据随时间或类目的连续变化趋势。

```ts
declare function line(dataKey: string, options?: LineOptions): SeriesDef
```

| 选项 | 类型 | 默认值 | 说明 |
| :--- | :--- | :--- | :--- |
| `color` | `string` | 自动取色 | 折线颜色。 |
| `curve` | `'linear' \| 'monotone' \| 'natural' \| 'step'` | `'linear'` | 曲线插值方式。分别代表折线（直线段）、单调三次样条、自然样条和阶梯线。度量数据保持默认的直线段，每个值读作一个点连向下一个点；平滑曲线读起来更像装饰。 |
| `strokeWidth` | `number` | `2` | 线条粗细（像素）。 |
| `dots` | `boolean` | `false` | 是否在每个数据点上画出实体小圆点。 |
| `label` | `string` | `dataKey` | 图例和提示框中展示的可读名称。 |
| `formatValue` | `ChartValueFormat` | `undefined` | 这个系列的值在提示框和隐藏数据表里怎么写。拿到每个值（空值也算）、provider 的语言和历法；返回 `null` 或 `undefined` 读作「无数据」。 |

### 柱状（bar）

柱状图用于对比不同分类或时间点下的数值大小。相同 `group` 的柱子会把带宽平分并排展示；相同 `stack` 的柱子会一层层堆叠起来展示。

```ts
declare function bar(dataKey: string, options?: BarOptions): SeriesDef
```

| 选项 | 类型 | 默认值 | 说明 |
| :--- | :--- | :--- | :--- |
| `color` | `ColorAccessor` | 自动取色 | 柱子填充色，可以是固定颜色字符串，也可以是基于数据项计算颜色的函数 `(datum, index) => string`。 |
| `opacity` | `number` | `1` | 柱子透明度，取值范围在 0 到 1 之间。 |
| `radius` | `number` | `4` | 柱子顶部的圆角半径（像素）。堆叠时只有最上面一层有圆角。 |
| `stack` | `string` | `undefined` | 堆叠分组名称。相同 `stack` 的系列会自底向上累加堆叠。 |
| `group` | `string` | `undefined` | 并排分组名称。相同 `group` 的系列会在每个类目下并排排列。 |
| `label` | `string` | `dataKey` | 图例和提示框中展示的可读名称。 |
| `formatValue` | `ChartValueFormat` | `undefined` | 这个系列的值在提示框和隐藏数据表里怎么写。拿到每个值（空值也算）、provider 的语言和历法；返回 `null` 或 `undefined` 读作「无数据」。 |

<DemoExample
  :demo="chartsBar"
  description="柱状图示例：收入和成本共用同一个 group 分组，在每个月份下并排显示。"
  locale="zh"
  title="柱状图"
/>

### 面积（area）

面积图在折线下方填充颜色，非常适合表现总量以及各部分占比的变化。如果给多个面积系列指定相同的 `stack` 名字，它们会逐层叠起来。

```ts
declare function area(dataKey: string, options?: AreaOptions): SeriesDef
```

| 选项 | 类型 | 默认值 | 说明 |
| :--- | :--- | :--- | :--- |
| `color` | `string` | 自动取色 | 面积填充色。 |
| `opacity` | `number` | `0.3` | 面积填充透明度。 |
| `curve` | `'linear' \| 'monotone' \| 'natural' \| 'step'` | `'linear'` | 曲线插值算法，默认直线段。度量数据保持直线段，每个值读作一个点；`'monotone'` 和 `'natural'` 会在点和点之间画出平滑出来的值。 |
| `stack` | `string` | `undefined` | 堆叠分组名称。相同 `stack` 的面积会依次堆叠。 |
| `gradient` | `boolean` | `false` | 是否使用垂直渐变填充。 |
| `stroke` | `boolean` | `true` | 是否在面积顶部画出边缘描边。 |
| `label` | `string` | `dataKey` | 图例和提示框中展示的可读名称。 |
| `formatValue` | `ChartValueFormat` | `undefined` | 这个系列的值在提示框和隐藏数据表里怎么写。拿到每个值（空值也算）、provider 的语言和历法；返回 `null` 或 `undefined` 读作「无数据」。 |

<DemoExample
  :demo="chartsStackedArea"
  description="堆叠面积图：成本与利润共用相同的 stack 标识，堆叠呈现整体总额。"
  locale="zh"
  title="堆叠面积图"
/>

### 散点（dot）

散点图用于展示离散数据点的分布情况。

```ts
declare function dot(dataKey: string, options?: DotOptions): SeriesDef
```

| 选项 | 类型 | 默认值 | 说明 |
| :--- | :--- | :--- | :--- |
| `color` | `ColorAccessor` | 自动取色 | 圆点颜色，支持传函数按点取色。 |
| `radius` | `number` | `4` | 圆点半径（像素）。 |
| `opacity` | `number` | `0.8` | 圆点透明度。 |
| `dodge` | `boolean` | `false` | 当多个点落在同一个 x 坐标时，是否在水平方向上稍微错开位置，避免重叠遮挡。 |
| `label` | `string` | `dataKey` | 图例和提示框中展示的可读名称。 |
| `formatValue` | `ChartValueFormat` | `undefined` | 这个系列的值在提示框和隐藏数据表里怎么写。拿到每个值（空值也算）、provider 的语言和历法；返回 `null` 或 `undefined` 读作「无数据」。 |

<DemoExample
  :demo="chartsDot"
  description="散点图示例：展示不同样本量下的得分与对照组数据点分布。"
  locale="zh"
  title="散点图"
/>

### 区间带（band）

区间带用于在上下两个边界字段之间涂满一层半透明的带状区域，通常用来展示预测区间的波动范围。它属于辅助标注标记，不会出现在图例和悬停提示框中。

区间带表示某一条折线的范围时，把 `follow(line)` 传给带的 `series`，例如 `band({ series: follow(forecast), upper: 'hi', lower: 'lo' })`，并把同一个折线定义放进图表的 `series`。这样带始终和折线同色，折线用的是调色板自动分配的颜色时也一样。带在 `series` 里保留自己的位置，可以排在折线前面、画在折线下面。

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

| 选项 | 类型 | 默认值 | 说明 |
| :--- | :--- | :--- | :--- |
| `upper` | `string` | **必填** | 上界数据列的字段名。 |
| `lower` | `string` | **必填** | 下界数据列的字段名。 |
| `color` | `string` | `'var(--color-accent)'` | 独立区间带的填充颜色。不能和 `series` 同时使用。 |
| `series` | `FollowedSeries` | `undefined` | 这条带跟随的折线，写成 `follow(line)`。带改用那条线的颜色（显式颜色，否则是调色板颜色），不占调色板槽位，不进图例、提示框和数据表。那条线不在图表的 `series` 里时，带用兜底的系列色，开发环境下图表警告一次。 |
| `opacity` | `number` | `0.15` | 区域透明度。 |

### 参考线（referenceLine）

参考线可以在图表指定的位置画一条横线、竖线，或者在两个值之间涂上一段浅色参考带，常用于标记阈值、目标值或一段时间（比如故障窗口）。它属于辅助标注标记，不进入图例和提示框。

数值 x 轴上 `x`、`x2` 写数字；分类 x 轴上写分类名，竖线落在分类中央，`x` 到 `x2` 的参考带把两端的分类整个盖住，相邻分类的带正好接上。超出绘图区的部分被裁掉，完全在绘图区外的区间什么也不画。`x2` 在这条 x 轴上没有位置时只画 `x` 处的竖线，开发环境下警告一次。

```ts
referenceLine({ y: 100, label: '目标' })
referenceLine({ x: 'Jun 10', x2: 'Jun 11', label: '故障' })
```

```ts
declare function referenceLine(options: ReferenceLineOptions): SeriesDef
```

| 选项 | 类型 | 默认值 | 说明 |
| :--- | :--- | :--- | :--- |
| `y` | `number` | `undefined` | 在指定的 y 轴数值位置画一条水平横线。 |
| `y2` | `number` | `undefined` | 第二个 y 轴数值。如果同时传入 `y` 和 `y2`，会在两者之间涂上一片参考带。 |
| `x` | `number \| string` | `undefined` | 在这个 x 处画一条垂直竖线：数值 x 轴上写数字，分类 x 轴上写分类名。 |
| `x2` | `number \| string` | `undefined` | 第二个 x 值。同时传入 `x` 和 `x2` 时在两者之间涂上一片参考带，两侧各画一条虚线边。分类 x 轴上带子把两端的分类整个盖住。不能和 `y`、`y2` 同时使用。 |
| `color` | `string` | `'var(--astryx-color-border-emphasized)'` | 线条或参考带的颜色。 |
| `strokeWidth` | `number` | `1` | 描边粗细（像素）。 |
| `strokeDasharray` | `string` | `'6 3'` | 虚线样式，如 `'4 4'`。 |
| `label` | `string` | `undefined` | 显示在线条旁边的文字标签内容。x 区间的标签牌居中放在可见的那段上方，绘图区放不下时不画。 |
| `labelPosition` | `'start' \| 'end'` | `'end'` | 标签对齐位置。横线对应左/右端，竖线和 x 区间对应底/顶端。 |
| `bandOpacity` | `number` | `0.1` | 参考带的填充透明度（设置了 `y2` 或 `x2` 时生效）。 |

<DemoExample
  :demo="chartsBandReference"
  description="区间带与参考线：底层绘制预测波动的带状面积，中间绘制实际折线，上方横穿一条虚线目标参考线。"
  locale="zh"
  title="区间带与参考线"
/>

### 误差条（errorBar）

误差条（须线）用于展示数值的不确定性范围。它通常配合 `bar()` 或 `dot()` 一起使用。需要注意的是，误差条传入的上下界字段是绝对数值，因此即使上下误差不对称也可以正确绘制。如果某一行缺失了上界或下界，则会直接跳过该点，不会绘制零刻度须线。它属于辅助标注标记，不进入图例和提示框。

误差条表示某一组柱子的区间时，把 `follow(bar)` 传给误差条的 `series`，例如 `errorBar({ series: follow(control), high: 'hi', low: 'lo' })`，并把同一个柱子定义放进图表的 `series`。每根须线就画在自己的柱子上，柱子分组或堆叠并排时也一样；没有跟随时须线画在分类中央。

```ts
declare function errorBar(options: ErrorBarOptions): SeriesDef
```

| 选项 | 类型 | 默认值 | 说明 |
| :--- | :--- | :--- | :--- |
| `high` | `string` | **必填** | 上界数据列的字段名（绝对值）。 |
| `low` | `string` | **必填** | 下界数据列的字段名（绝对值）。 |
| `color` | `string` | `'var(--astryx-color-text-primary)'` | 描边线条颜色。 |
| `strokeWidth` | `number` | `1.5` | 线条粗细（像素）。 |
| `capWidth` | `number` | `8` | 须线两端小横杠的宽度（像素）。 |
| `series` | `FollowedSeries` | `undefined` | 这些误差条跟随的柱子，写成 `follow(bar)`。每根须线画在那根柱子同一行的 x 上，上下界仍读 `high`、`low`，颜色和小横杠不变。柱子不在图表的 `series` 里时须线保留自己的 x，开发环境下图表警告一次。 |

<DemoExample
  :demo="chartsErrorBar"
  description="误差条：对照组和实验组的柱子并排，每组误差条用 follow() 画在自己的柱子上，展示均值及 95% 置信区间。"
  locale="zh"
  title="误差条"
/>

### 趋势线（trendLine）

趋势线是穿过每行数据一个值的标注，比如拟合趋势、移动平均、预测或目标路径。值由你算好放在数据里，图表像 `line()` 一样把它画出来，默认是虚线，不进入提示框、图例、调色板和隐藏数据表。

```ts
declare function trendLine(dataKey: string, options?: TrendLineOptions): SeriesDef
```

它的有限值和其他系列一样参与自动 y 轴范围；要固定刻度就给图表设 `yDomain`。预测需要为未来的 x 准备数据行。和 `line()` 不同，遇到缺失值或非有限值时趋势线会连过去，因为标注上缺一行只是没给这个值；确实需要断开时画成两个标记。数据行按顺序连接，散点数据先按 x 排序。在图表的 `subtitle` 或图旁的可见文字里说明趋势表示什么（`subtitle` 就是图表的无障碍描述）；读者需要的确切数值，比如预测值，放在图表之外给出，这个标记不对外暴露任何值。

| 选项 | 类型 | 默认值 | 说明 |
| :--- | :--- | :--- | :--- |
| `color` | `string` | `'var(--astryx-color-text-secondary)'` | 描边和标签颜色。 |
| `curve` | `'linear' \| 'monotone' \| 'natural' \| 'step'` | `'linear'` | 点怎么连，和 `line()` 一样。 |
| `strokeWidth` | `number` | `1.5` | 描边宽度（像素）。 |
| `strokeDasharray` | `string` | `'6 3'` | 虚线样式。 |
| `label` | `string` | `undefined` | 画在线上最后一个可见点处的标签牌文字。标签牌宽度按字数估算；绘图区放不下标签牌时不画。 |

<DemoExample
  :demo="chartsTrendLine"
  description="散点加趋势线：虚线是得分的线性趋势并带“趋势”标签，背后一段用 referenceLine 的 x、x2 涂出的试点期。"
  locale="zh"
  title="趋势线"
/>

### 蜡烛图（candlestick）

蜡烛图（K 线图）用于金融等场景，展示一段时间内的开盘、最高、最低和收盘价。

```ts
declare function candlestick(options: CandlestickOptions): SeriesDef
```

| 选项 | 类型 | 默认值 | 说明 |
| :--- | :--- | :--- | :--- |
| `open` | `string` | **必填** | 开盘价字段名。 |
| `high` | `string` | **必填** | 最高价字段名。 |
| `low` | `string` | **必填** | 最低价字段名。 |
| `close` | `string` | **必填** | 收盘价字段名。 |
| `upColor` | `string` | `'var(--astryx-color-success)'` | 阳线（收盘价高于或等于开盘价）的颜色。 |
| `downColor` | `string` | `'var(--astryx-color-error)'` | 阴线（收盘价低于开盘价）的颜色。 |
| `formatValue` | `ChartValueFormat` | `undefined` | 这个系列的值在提示框和隐藏数据表里怎么写。拿到每个值（空值也算）、provider 的语言和历法；返回 `null` 或 `undefined` 读作「无数据」。 |

<DemoExample
  :demo="chartsCandlestick"
  description="蜡烛图（K 线图）：展示一周内股票或商品的价格走势。"
  locale="zh"
  title="蜡烛图"
/>

## 坐标轴、网格、图例、提示框

图表的辅助元素均以独立组件的形式提供，你可以自由组合和调整。在 `<Chart>` 上直接给 `legend` 或 `tooltip` 传 `true` 即可启用默认样式，也可以传配置对象调整位置。

### 坐标轴（ChartAxis）

坐标轴绘制在图表四周，负责标注刻度与文字。分类轴会按四边空间确定性规划标签：顶/底轴依次尝试单行、按词折行、截断、旋转（45°–90°）与抽稀，左/右轴不旋转；被缩短的标签在悬停或轻触时显示全文。连续轴保持单行自动抽稀行为。

| 属性 | 类型 | 默认值 | 说明 |
| :--- | :--- | :--- | :--- |
| `position` | `'top' \| 'right' \| 'bottom' \| 'left'` | **必填** | 绘制在哪一条边上。 |
| `tickCount` | `number` | `5` | 期望显示的刻度数量（该值为参考值，d3 会计算出最工整的步长）。 |
| `maxTicks` | `number` | `undefined` | 允许显示的最大刻度文字数量，超出时会等间隔抽稀，首尾文字保留。不设时按轴的宽度自动抽稀；设了就压过这个自动值，窄图上文字可能挤在一起，所以一般别设。 |
| `formatTick` | `ChartValueFormat` | `undefined` | 每个保留下来的刻度的文字格式。拿到刻度值、provider 的语言和 provider 解析出的历法，所以 `compactNumber` 这类内置格式化函数不用包一层。不给、或者返回 `null`、`undefined` 时，连续刻度显示 `String(value)`，和提示框、数据表的默认文字一样（年份读作 `2019`，负数读作 `-20000`），分类刻度显示分类名。`truncate` 作用在返回的文字上。 |
| `tickFormat` | `(value: unknown) => string \| null \| undefined` | `undefined` | 旧名字，已弃用，只拿到刻度值。和 `formatTick` 同时给时以 `formatTick` 为准。 |
| `truncate` | `number` | `undefined` | 刻度文字最大字符数，超出截断并追加省略号。分类轴上悬停或轻触可查看截断前的全文。 |
| `maxLabelLines` | `number` | `2` | 分类轴标签在截断省略号前最多折成的行数。仅在词边界折行，并受图表该边可用空间上限约束；非正整数回退到默认值 `2`。连续轴保持单行。 |
| `animated` | `boolean` | `true` | 刻度位置发生变化时是否开启平滑过渡动画。 |
| `showAxisLine` | `boolean` | 仅底轴为 `true` | 是否绘制轴线。如果设置了 `showTicks`，无论哪条轴都会强制画出轴线。 |
| `showTicks` | `boolean` | `false` | 是否在每个刻度位置画一小段垂直的短刻度须线。 |

### 网格（ChartGrid）

网格线绘制在数据图形底层，帮助读者对齐数值。

| 属性 | 类型 | 默认值 | 说明 |
| :--- | :--- | :--- | :--- |
| `horizontal` | `boolean` | `true` | 是否绘制水平网格线。 |
| `vertical` | `boolean` | `false` | 是否绘制垂直网格线。 |
| `tickCount` | `number` | `5` | 大约绘制几条网格线。与 `<ChartAxis>` 的 `tickCount` 保持一致可使网格与刻度完全对齐。 |

### 图例（ChartLegend）

图例列出各个系列的名称与代表色。在 `<Chart>` 上写 `legend` 就会显示（默认不显示），也可以单独使用 `<ChartLegend>` 组件。

| 属性 | 类型 | 默认值 | 说明 |
| :--- | :--- | :--- | :--- |
| `items` | `LegendItem[]` | `[]` | 显式指定的图例项数组。不传则自动从系列推导。 |
| `position` | `'top' \| 'bottom' \| 'start' \| 'end'` | `'bottom'` | 图例相对图表画布的停靠方位。`start` 和 `end` 会跟随阅读方向。 |
| `alignment` | `'start' \| 'center' \| 'end'` | `'start'` | 图例项在所在边上的对齐方式。 |

### 提示框（ChartTooltip）

鼠标悬停在图表上时，提示框会展示当前位置对应的数据明细：标题是 x 值，下面每行是一个系列的值。标题用图表的 `formatXValue`，每行用自己系列的 `formatValue`；没有格式时，`null` 或 `undefined` 读作翻译好的「无数据」，其他值按 `String(value)` 显示。格式返回 `null` 或 `undefined` 同样读作「无数据」，返回字符串（空串也算）就照原样显示。图表画了不止一个主系列时，每行都带系列名，悬停处只算出一行也一样；不读任何数据列的主系列不占行。

```ts
const series = [
  line('revenue', { label: '收入', formatValue: currency('¥') }),
  line('conversion', { label: '转化率', formatValue: percent }),
]
// <Chart :series="series" :format-x-value="shortDate" tooltip />
```

| 属性 | 类型 | 默认值 | 说明 |
| :--- | :--- | :--- | :--- |
| `series` | `readonly SeriesDef[]` | 由 Chart 注入 | 系列定义。独立使用该组件时需要传入同一份 `series` 数组。 |
| `hoverIndicator` | `boolean` | `true` | 悬停时是否绘制辅助指示。柱状图高亮整列，折线、面积和散点绘制垂直指示线。 |
| `showHoverDots` | `boolean` | `true` | 是否在悬停的数据点上显示高亮小圆点（柱状图自动跳过）。 |
| `placement` | `'auto' \| 'right' \| 'left' \| 'top'` | `'auto'` | 浮层卡片相对悬停点的位置。`auto` 会优先靠右，放不下时自动翻转到左侧。 |

### 颜色色块（ChartSwatch）

用于在图例或自定义提示框中绘制一小块系列代表色标。

| 属性 | 类型 | 默认值 | 说明 |
| :--- | :--- | :--- | :--- |
| `color` | `string` | **必填** | 填充颜色值。 |
| `variant` | `'square' \| 'line'` | `'square'` | 色块形态。`square` 渲染为小方块（适合柱状），`line` 渲染为一小段短线（适合折线和面积）。 |

### 自定义提示框内容

如果内置提示框的样式无法满足要求，可以通过 `<Chart>` 的 `#tooltip` 插槽自定义浮层内容。插槽向外暴露当前悬停的横坐标原始值 `xValue` 和各系列的数据明细 `rows`；每行带原始的 `value` 和默认卡片显示的文字 `formattedValue`。用自定义内容时图表不会为标题调用 `formatXValue`：

```vue
<template>
  <Chart :data="monthly" x-key="month" :series="series" tooltip>
    <template #tooltip="{ xValue, rows }">
      <div class="my-custom-tooltip">
        <strong>{{ xValue }}</strong>
        <div v-for="row in asRows(rows)" :key="row.key">
          <ChartSwatch :color="row.color" variant="line" />
          {{ row.label }}：{{ money(row.value) }}
        </div>
      </div>
    </template>
  </Chart>
</template>
```

<DemoExample
  :demo="chartsCustomTooltip"
  description="自定义悬停提示框：通过 #tooltip 插槽读取当前数据并按自定义格式排版渲染。"
  locale="zh"
  title="自定义提示框"
/>

## 颜色

如果创建系列时没有显式指定颜色，图表会根据主题里的分类色板，按顺序自动给每个系列分配颜色。

所有的图表颜色底层都是基于 CSS 变量实现的。这意味着当页面切换主题风格，或者从浅色模式切换到深色模式时，图表上的颜色会自动跟随环境刷新，不需要重新渲染整张图表。

如果你需要手动获取当前图表体系的配色方案，可以调用 `useChartColors()` 组合式函数。它返回的对象在整个包中全局共享且保持不变，其包含的成员如下：

- `categorical(n: number)`：获取包含指定数量的分类色数组。数量超出槽位时会自动循环。
- `sequential`：顺序色阶对象，支持 9 种色相（`blue`、`shamrock`、`orange`、`pink`、`purple`、`red`、`teal`、`yellow`、`gray`）。传入数量 `n` 即可返回渐变过渡色数组。
- `diverging`：双极发散配色。提供 `positiveNegative`（正负分明）、`coldHot`（冷暖分明）以及 `custom`（自定义两侧色相）方法。
- `semantic`：语义单色值对象，包含 `positive`、`negative`、`warning` 和 `neutral` 四种标准状态色。
- `structural`：图表骨架的结构色，包含 `axis`（坐标轴线）、`grid`（网格线）、`tick`（刻度短线）和 `label`（文本标签）四种颜色。
- `alpha(color: string, opacity: number)`：按指定透明度生成带透明通道的颜色值（若为 CSS 变量则自动采用 `color-mix()` 处理）。

## 格式化函数

图表库内置了一组常用的格式化函数，它们都是 `ChartValueFormat`：入参是值、语言和历法，返回文字，或返回 `null`、`undefined` 让图表用默认文字（可以直接赋给 `ChartValueFormat` 类型，不必再包一层）。所有格式化函数都遵循安全原则：如果遇到 `NaN`、`Infinity` 或无法解析的值，会原样返回原字符串，绝对不会在界面上打印出异常信息，也不会报错崩溃。数字格式化器把 `null`、`undefined`、布尔值和空白字符串都视为缺失（返回 `undefined`），并在负数舍入成零时去掉负号。

- `compactNumber(value, locale)`：将大数字缩写。例如 `1200` 转为「1.2K」，`1500000` 转为「1.5M」，`1e12` 转为「1T」。
- `fullNumber(options?)`：创建完整数字格式化器，不用缩写，按语言习惯分组写出整个数字，例如「1,234,567」「1,234.5」。小数默认最多保留三位，可用 `minimumFractionDigits`、`maximumFractionDigits` 调整；`Intl` 不接受的选项会在调用 `fullNumber()` 时抛出 `RangeError`。
- `currency(symbol?, localeOrOptions?)`：创建货币格式化器。例如 `currency('¥')` 可以直接传给 `ChartAxis` 的 `formatTick` 属性，数值大于一千时会自动应用缩写（如「¥1.5K」）。传入 `{ compact: false, minimumFractionDigits?, maximumFractionDigits? }` 可输出完整金额并校验小数位选项；第二个参数仍兼容直接传语言，且优先于调用时传入的语言。
- `percent(value, locale)`：将小数比例转换为百分比。例如 `0.45` 转换为「45%」，`0.005` 转换为「0.5%」。
- `shortDate(value, locale, calendar?)`：将日期格式化为简短的月日。例如「Jan 5」或「3月12日」。默认用格里高利历，传入 `Intl` 历法标识（如 `'persian'`）可以换成别的历法。
- `monthYear(value, locale, calendar?)`：将日期格式化为年月。例如「Jan 2024」或「2025年3月」。历法参数同上。
- `formatList(values, locale)`：按指定语言的语法规则把多个词汇拼接为自然语言列表，例如将数组拼成「甲、乙和丙」。

## 大数据折线缩减

`m4Reduce` 按 x 轴像素宽度分组，每组保留首点、尾点、最低点和最高点。它用于减少大数据折线的渲染量，并保留当前分辨率下可见的峰值和低谷。

```ts
import { m4Reduce } from '@astryx-vue/charts'

const reduced = m4Reduce(rawData, chartWidth, xDomain)
```

输入数据必须按 `x` 升序排列。`width` 是图表的正数像素宽度；输出最多包含 `4 × ceil(width)` 个点。传入 `xDomain` 时，它应与图表的 x 轴范围一致，范围外的点会归入最近的边缘桶。函数不会修改输入点；数据量已经足够小时会直接返回原数组。

| 参数 | 类型 | 说明 |
| --- | --- | --- |
| `data` | `M4Point[]` | 按 x 升序排列的 `{ x, y }` 数据点。 |
| `width` | `number` | 用于分桶的正数像素宽度。 |
| `xDomain` | `[number, number]` | 可选的 x 轴范围；省略时使用数据的首尾 x 值。 |

<DemoExample :demo="chartsM4" description="12,000 个原始数据点与 M4 缩减结果的折线对比，保留相同的主要峰值和低谷。" locale="zh" title="M4 折线缩减" />

## 径向图

`RadialChart` 使用独立的径向坐标系。传入 `axes` 时绘制雷达图；传入 `valueKey` 而不传 `axes` 时绘制饼图或 donut。网格、面积、扇区和提示框共享同一份中心点、半径和角度计算。

| RadialChart 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `data` | `Record<string, unknown>[]` | **必填** | 雷达图的系列行，或饼图的扇区行。 |
| `width` / `height` | `number` | `0` / `400` | 浏览器自动测量容器宽度；SSR 必须显式传 `width`。 |
| `axes` | `string[]` | `undefined` | 雷达图的轴字段；提供后进入雷达模式。 |
| `valueKey` | `string` | `undefined` | 饼图扇区的数值字段。非有限数和负数按 0 处理。 |
| `labelKey` | `string` | `undefined` | 饼图扇区的标签字段。 |
| `innerRadius` | `number` | `0` | 内半径占外半径的比例；例如 `0.6` 创建 donut。 |
| `padAngle` | `number` | `0.02` | 相邻扇区之间的弧度间隔。 |
| `interactive` | `boolean` | `false` | 打开提示框的触摸操作（点按显示、拖动查看、抬起收起），手指拖动时页面不滚动。关闭时触摸交给页面，保留 `pan-y`；鼠标悬停两种情况下都能用。 |
| `label` | `string` | 按模式生成 | SVG 的无障碍名称。 |

### 雷达图

`RadialGrid` 绘制同心多边形和轴线，`RadialArea` 绘制一个数据行，`RadialAxis` 绘制轴标签。`RadialArea` 的 `dataKey` 用于匹配行内任意字符串字段的值；没有匹配时使用第一行。

```vue
<RadialChart :data="data" :axes="['speed', 'handling']" :height="360">
  <RadialGrid :rings="5" />
  <RadialArea data-key="Model A" :color="colors[0]" dots />
  <RadialAxis />
  <RadialTooltip />
</RadialChart>
```

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `RadialGrid.rings` | `number` | `5` | 同心网格环数。 |
| `RadialAxis.labelOffset` | `number` | `16` | 标签超出外环的距离。 |
| `RadialArea.dataKey` | `string` | **必填** | 要绘制的数据行标识。 |
| `RadialArea.color` | `string` | **必填** | 填充和描边颜色。 |
| `RadialArea.opacity` | `number` | `0.2` | 填充透明度。 |
| `RadialArea.strokeWidth` | `number` | `2` | 多边形描边宽度。 |
| `RadialArea.dots` / `dotRadius` | `boolean` / `number` | `false` / `4` | 是否显示顶点及顶点半径。 |

<DemoExample :demo="chartsRadialSpider" description="五轴双系列雷达图，包含网格、顶点、标签和悬停提示。" locale="zh" title="雷达图" />

### 饼图和 donut

`RadialSlice` 根据 `valueKey` 的占比绘制扇区。`innerRadius` 大于 0 时形成内孔；`cornerRadius` 使用真实圆弧绘制圆角。百分比标签可通过 `labels` 和 `labelThreshold` 控制。

```vue
<RadialChart :data="data" value-key="revenue" label-key="region" :inner-radius="0.6">
  <RadialSlice :colors="colors" :corner-radius="4" />
  <RadialTooltip />
</RadialChart>
```

| RadialSlice 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `colors` | `string[]` | **必填** | 按数据顺序循环使用的扇区颜色。 |
| `cornerRadius` | `number` | `0` | 扇区内外边缘的圆角半径。 |
| `labels` | `boolean` | `true` | 是否显示百分比标签。 |
| `labelThreshold` | `number` | `5` | 显示标签所需的最低百分比。 |

<DemoExample :demo="chartsRadialPie" description="带内孔、真实圆角、百分比标签和悬停高亮的区域收入 donut。" locale="zh" title="Donut 图" />

### 径向提示框

`RadialTooltip` 在饼图中按半径和角度命中扇区，在雷达图中显示最近的轴及该轴的最大系列值。鼠标悬停随时可用；图表打开 `interactive` 后，触摸点按和拖动才生效。`highlight` 默认绘制并外移当前扇区的轮廓，`highlightOffset` 控制外移距离。

自定义内容使用默认插槽，插槽参数为 `label`、`value`、`percentage` 和 `index`：

```vue
<RadialTooltip>
  <template #default="{ label, value, percentage }">
    <strong>{{ label }}</strong>
    {{ value }} · {{ Math.round((percentage ?? 0) * 100) }}%
  </template>
</RadialTooltip>
```

## 桑基图

`SankeyChart` 用带宽表示节点之间的流量。节点放在列中，连线越宽，数值越大。省略 `columns` 时会按连接方向自动分列；也可以传入字符串数组，或带 `label` 的列定义。

每个节点的 `value` 应是经过该节点的总流量。为保证图形与数据一致，节点的流入量、流出量和节点总值应由同一份业务数据计算。

```vue
<SankeyChart :nodes="nodes" :links="links" :columns="columns" :min-column-width="180" label="访客转化流向">
  <SankeyGrid />
  <SankeyLink color="gradient" :opacity="0.72" />
  <SankeyNode />
  <SankeyLabel />
</SankeyChart>
```

| SankeyChart 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `nodes` | `SankeyNodeDatum[]` | **必填** | 节点的 `id`、`label`、总 `value` 和可选 OKLCH `color`。 |
| `links` | `SankeyLinkDatum[]` | **必填** | 使用源节点和目标节点 ID 描述的流量。 |
| `columns` | `SankeyColumn[]` | 自动分列 | 字符串 ID 数组或 `{ ids, label }` 定义的混合数组。 |
| `width` / `height` | `number` | `0` / `320` | 浏览器自动测量容器宽度；SSR 必须显式传 `width`。 |
| `nodeWidth` / `nodeGap` | `number` | `20` / `14` | 节点条宽度和同列节点间距。 |
| `nodeColor` | `string` | `undefined` | 使用一个 CSS 颜色覆盖全部节点，标签同步调整对比色。 |
| `minColumnWidth` | `number` | `160` | 每列最小宽度；空间不足时横向滚动，滚动区域可键盘聚焦。 |
| `label` | `string` | 按语言生成 | SVG 和滚动区域的无障碍名称。 |

### 连线、节点和标签

`SankeyLink` 默认使用源节点到目标节点的渐变；`color` 也支持 `'source'`、`'target'`、任意 CSS 颜色或 `{ gradient: number }`，数值范围为 0–1。`tension` 控制贝塞尔曲线弯曲程度，`0` 为直线。每张图的渐变 ID 独立，不会在多图页面互相引用。

`SankeyNode` 的 `glow` 控制节点光晕。`SankeyLabel` 根据节点高度选择条内旋转标签或节点旁标签，末列标签向左放置以避免裁切；`formatValue` 自定义数值格式，`showPercent` 控制后续列的百分比。百分比以最大列总值为 100%。

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `SankeyGrid.dashArray` | `string` | `'4 4'` | 列网格虚线样式。 |
| `SankeyGrid.color` / `opacity` | `string` / `number` | 主题边框 / `0.3` | 网格颜色和不透明度。 |
| `SankeyGrid.showHeaders` | `boolean` | `true` | 是否显示富列定义中的列标题。 |
| `SankeyLink.color` | `SankeyLinkColor` | `'gradient'` | 渐变、源色、目标色或统一颜色。 |
| `SankeyLink.opacity` / `tension` | `number` | `0.7` / `0.5` | 连线不透明度和弯曲程度。 |
| `SankeyNode.glow` | `boolean` | `true` | 是否绘制节点光晕。 |
| `SankeyLabel.showPercent` | `boolean` | `true` | 是否显示后续列节点百分比。 |
| `SankeyLabel.formatValue` | `(value: number) => string` | 紧凑数字 | 自定义标签数值格式。 |

不超过 100 条连线时，组件会输出视觉隐藏的来源、去向和数值表格，供读屏软件读取。

<DemoExample :demo="chartsSankey" description="三列访客流向，展示渐变流向带、节点标签和列标题；窄屏可横向滚动。" locale="zh" title="桑基图" />

## 三维 SVG 图表

`ThreeDChart` 把 x/y/z 数据归一化后投影到二维 SVG，并按深度排序绘制。它不需要 WebGL。`interactive` 开启后，可拖动旋转相机；聚焦图表后，方向键每次旋转 10°，俯仰角限制在 -89° 到 89°。

```vue
<ThreeDChart :data="data" x-key="x" y-key="y" z-key="z" interactive>
  <ThreeDGrid />
  <ThreeDAxis />
  <ThreeDScatter color="var(--astryx-color-data-1)" />
</ThreeDChart>
```

| ThreeDChart 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `data` | `Record<string, unknown>[]` | **必填** | 三维数据行；图元跳过含非有限数值的行。 |
| `xKey` / `yKey` / `zKey` | `string` | **必填** | 三个维度的字段名，y 为高度。 |
| `xDomain` / `yDomain` / `zDomain` | `[number, number]` | 数据范围 | 可选的显式数值范围。 |
| `width` / `height` | `number` | `0` / `400` | 浏览器自动测量容器宽度；SSR 必须显式传 `width`。 |
| `azimuth` / `elevation` | `number` | `35` / `25` | 初始方位角和俯仰角，单位为度。 |
| `interactive` | `boolean` | `false` | 启用指针拖动和方向键旋转，并保留触摸拖动所需的指针捕获。 |
| `autoRotate` | `number` | `0` | 每帧方位角增量；悬停或聚焦时暂停，减少动态效果偏好下停用。 |
| `label` | `string` | 按字段生成 | SVG 的无障碍名称。 |

自动旋转约每 50ms 更新一次，并按实际经过时间计算角度。开启交互或自动旋转时，SVG 可键盘聚焦；仅开启自动旋转时，方向键不会改变相机。

### 三维图元

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `ThreeDScatter.color` | `string` | **必填** | 散点颜色；半径和不透明度随深度变化。 |
| `ThreeDScatter.radius` / `opacity` | `number` | `4` / `0.85` | 散点基础半径和不透明度。 |
| `ThreeDBar.color` | `string` | **必填** | 柱体三个面的颜色和描边。 |
| `ThreeDBar.barWidth` / `barDepth` | `number` | `0.06` / `0.06` | 归一化坐标中的柱体宽度和深度，不是像素值。 |
| `ThreeDGrid.divisions` | `number` | `5` | 地面 x/z 两个方向的分段数。 |
| `ThreeDAxis.labels` | `boolean` | `true` | 是否显示字段名和 domain 标签。 |
| `ThreeDSurface.colorRange` | `string[]` | **必填** | 从低到高的高度颜色序列。 |
| `ThreeDSurface.opacity` | `number` | `0.8` | 曲面填充不透明度。 |
| `ThreeDSurface.wireframe` | `boolean` | `false` | 只绘制网格线，不填充面。 |

`ThreeDSurface` 的数据应形成完整 x/z 网格；缺格或非法点对应的面会跳过。以下示例都可拖动或用方向键旋转。

<DemoExample :demo="chartsThreeDScatter" description="三组三维散点、地面网格和坐标轴，支持拖动与方向键旋转。" locale="zh" title="三维散点" />

<DemoExample :demo="chartsThreeDBar" description="具有顶面、正面和侧面明暗层次的三维柱体。" locale="zh" title="三维柱图" />

<DemoExample :demo="chartsThreeDSurface" description="按高度着色的连续波浪曲面，缺格保护可阻止非法几何。" locale="zh" title="三维曲面" />

`ThreeDScatterGL` 和其他 GL/WebGL 图元不在当前包中。

## 框选范围

在 `<Chart>` 的 `interactions` 插槽里放 `<ChartBrush>`，用户就可以在绘图区拖动选择范围。`mode="x"` 只选横向范围，适合时间窗口；`mode="xy"` 选择矩形区域，适合散点图。

```vue
<Chart :data="data" x-key="x" :series="series">
  <template #interactions>
    <ChartBrush @brush="onBrush" @clear="clearSelection" />
  </template>
</Chart>
```

`brush` 事件的参数是 `(range, data)`：`range.x` 是数据坐标里的 `[最小值, 最大值]`，xy 模式还会提供 `range.y`；`data` 是落在选区内的原始数据行。`clear` 表示没有形成拖动的点击。

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `mode` | `'x' \| 'xy'` | `'x'` | 横向或矩形框选。 |
| `color` | `string` | `var(--astryx-color-accent)` | 选区颜色。 |
| `opacity` | `number` | `0.15` | 选区填充透明度。 |

<DemoExample :demo="chartsBrush" description="拖动选择一段数据，查看返回的范围和命中行数。" locale="zh" title="框选数据" />

## 选择数据点

在 `interactions` 插槽里放 `<ChartSelect>`，用户就可以点击或触摸最近的数据点。距离所有点都超过 30 像素时不会触发选择。

`selected` 是受控属性，由调用方保存数据行下标。普通点击只保留当前点；按住 Shift 或 Meta 点击会切换该点的选中状态，同时保留其他选中项。

```vue
<Chart :data="data" x-key="month" :series="series">
  <template #interactions>
    <ChartSelect :selected="selected" @selection-change="selected = $event" />
  </template>
</Chart>
```

`select` 事件返回 `(datum, index)`；`selection-change` 返回新的下标数组。组件会根据已算好的点位画出选中圆环，支持数值和分类 x 轴。

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `selected` | `number[]` | `[]` | 当前选中的数据行下标。 |
| `color` | `string` | `var(--astryx-color-accent)` | 选中圆环的颜色。 |
| `radius` | `number` | `6` | 选中圆环的半径。 |

<DemoExample :demo="chartsSelect" description="点击选择数据点，使用 Shift 或 Meta 切换多选。" locale="zh" title="选择数据点" />

## 缩放和平移

在 `interactions` 插槽里放 `<ChartZoom>`，用户就可以通过滚轮或双指手势缩放，并拖动平移图表。右上角工具栏提供放大、缩小和重置按钮；`toolbar="false"` 可以隐藏它。在图表上滚动滚轮只缩放图表，不会带着页面滚动；只有横向分量的滚动仍然交给页面。

Zoom 通过事件更新受控 domain，不会直接修改 `<Chart>` 的内部状态：

```vue
<Chart :data="data" x-key="x" :series="series" :x-domain="xDomain" :y-domain="yDomain">
  <template #interactions>
    <ChartZoom @x-domain-change="xDomain = $event" @y-domain-change="yDomain = $event" />
  </template>
</Chart>
```

重置会回到 ChartZoom 挂载时的初始 domain。分类 x 轴不参与数值缩放和平移；`xOnly` 或 `yOnly` 可以只操作一条轴。

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `zoomSpeed` | `number` | `0.1` | 每次滚轮刻度的缩放速度。 |
| `xOnly` | `boolean` | `false` | 只操作 x 轴。 |
| `yOnly` | `boolean` | `false` | 只操作 y 轴。 |
| `toolbar` | `false \| 'top-right' \| 'top-left' \| 'bottom-right' \| 'bottom-left'` | `'top-right'` | 工具栏位置或隐藏。 |

<DemoExample :demo="chartsZoom" description="使用滚轮、双指、拖动和工具栏调整图表范围。" locale="zh" title="缩放和平移" />

## 流式数据范围

`useChartRange` 管理持续追加数据时的受控 x/y 范围。`push(x, y)` 每接收一个点就同步更新范围；在 `<script setup>` 中通过 `.value` 读取，在模板中会自动解包。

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

x 轴在预热阶段从 `[0, max(x, 1)]` 扩展；达到 `xWindow` 后变为 `[x - xWindow, x]`。y 轴默认跟踪已经观察到的历史最小值和最大值，旧点离开 x 窗口时不会重新缩小 y 范围。`reset()` 会清空这些记录并恢复初始范围。

| 选项 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `xWindow` | `number` | **必填** | x 轴滑动窗口宽度。 |
| `yDomain` | `[number, number]` | `undefined` | 固定 y 轴范围；提供后停用自动跟踪。 |
| `yPadding` | `number` | `0.1` | 自动 y 轴范围在上下两侧保留的比例。 |
| `yCenter` | `boolean` | `false` | 让自动 y 轴以 0 为中心对称展开。 |

<DemoExample :demo="chartsRange" description="启动流式追加、暂停和重置，观察受控 x/y 范围的变化。" locale="zh" title="流式数据范围" />

## 无障碍

图表在可访问性方面做了完善的无障碍设计，让视障人士通过读屏软件也能了解图表内容：

- 整个图表根元素具有 `role="img"` 角色属性。
- 图表的无障碍名称优先使用传入的 `title` 属性；如果没有提供 `title`，系统会根据包含的主要系列与 x 轴字段自动拼接出清晰的语义名称（如「月度 收入和成本 走势」）；如果全是辅助标注线，则默认退化为「图表」。
- 传入的 `subtitle` 会自动关联为图表的无障碍长描述。
- 当数据单元格总数（数据行数 × 数据列数）不超过 100 个（即常量 `MAX_TABLE_POINTS`）时，图表会自动生成一份在视觉上完全隐藏的数据表格（通过 `VisuallyHidden` 隐藏在屏幕外）。读屏软件能够直接逐行朗读表格中的精准数据；超过 100 个单元格时，会改为渲染视觉隐藏的按列摘要（含每列数据点数、最小值与最大值及其首次出现位置、缺失数；全缺失列省略极值），单点数值不再以文本形式暴露，若读者需要逐行查看请另行提供数据视图。行标题和极值位置是 x 值（用 `formatXValue`），单元格和极值是各系列的值（每列用第一个读它的主系列的 `formatValue`），所以同一行同一系列的提示框文字和表格/摘要文字一致。没有格式时 `null` 或 `undefined` 读作翻译好的「无数据」，其他值按 `String(value)` 显示，空字符串仍留空。
- 样式令牌方面：`ChartAxis` 轴线与刻度线使用 `--astryx-color-border-emphasized` 和 `--astryx-border-width`，`ChartGrid` 网格线使用 `--astryx-color-border` 和 `--astryx-border-width`；`ChartTooltip` 卡片背景改用 `--astryx-color-background-surface`，上下内边距为 `--astryx-spacing-3`，默认内容标题与行间间距为 `2`；`ChartLegend` 色块与标签间距为 `1`，图例项间距在横纵方向统一为 `3`；`ChartSwatch` 方形色块圆角读取 `var(--astryx-radius-data-key, 2px)`。

## 服务端渲染

在服务端渲染（SSR）环境中运行时，由于不存在真实的浏览器 DOM，组件无法自动测量父级容器的实际像素宽度。

因此，在服务端渲染时，必须在 `<Chart>` 上显式传入 `width` 属性指定宽度像素值，服务端才能正确完成比例尺计算并完整输出包含路径和矩形的 SVG 标签。在浏览器端水合后，图表一旦首次测量到真实的容器宽度，便会自动接管并按真实容器尺寸响应式排版。

## 现在不支持的

为了保持包的轻量和聚焦，目前以下能力暂未包含在当前包中：
- 4 个基于 WebGL 的超大数据集标记（例如 `dotGL` 等标记）尚未收录于此包中。
- Nuxt 模块中尚未提供针对 `@astryx-vue/charts` 的自动引入配置开关，在 Nuxt 项目中使用时需手动通过 npm 依赖导入。
