import type { ChartValueFormat } from '../types.js'

/** 坐标轴画在绘图区的哪一条边上。 */
export type ChartAxisPosition = 'top' | 'right' | 'bottom' | 'left'

export interface ChartAxisProps {
  /** 画在哪条边上 */
  position: ChartAxisPosition
  /** 想要几个刻度（近似值，d3 决定最终数量）@default 5 */
  tickCount?: number
  /**
   * 最多显示几个刻度文字，超出的按等间隔抽稀，首尾文字保留。
   * 不设时按轴的宽度自动抽稀；设了就压过这个自动值，窄图上文字可能挤在一起。
   */
  maxTicks?: number
  /**
   * 刻度文字的格式。拿到刻度值、provider 的语言和 provider 解析出的历法，所以
   * `compactNumber` 这类内置格式化函数不用包一层。不给、或者返回 `null`、`undefined` 时，
   * 连续刻度显示 `String(value)`（和提示框、数据表的默认文字一样），分类刻度显示分类名。
   * `truncate` 作用在返回的文字上。
   */
  formatTick?: ChartValueFormat
  /**
   * 旧名字，只拿到刻度值。同时给了 `formatTick` 时以 `formatTick` 为准。
   * @deprecated 改用 `formatTick`。
   */
  tickFormat?: (value: unknown) => string | null | undefined
  /** 把刻度文字截断到这么多个字（末尾补省略号） */
  truncate?: number
  /**
   * 分类轴标签在截断省略号前最多折成几行。只在词边界折行，
   * 图表分给该边的空间上限也可能进一步压低行数。非正整数回退默认值。
   * 连续轴保持单行。@default 2
   */
  maxLabelLines?: number
  /** 刻度滑动时要不要过渡动画，流式更新时更好看 @default true */
  animated?: boolean
  /**
   * 画不画轴线。默认只有 `position="bottom"` 画。
   * 开了 `showTicks` 会强制画上，不然刻度线没有着落。
   */
  showAxisLine?: boolean
  /** 每个刻度处画不画一小段垂直的短刻度线 @default false */
  showTicks?: boolean
}
