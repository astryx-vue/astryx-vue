import type { ChartMargin } from '../types.js'
import type { FittedText } from './textFit.js'
import { cutTextDirection } from '@astryx-vue/core/internal/text-direction'
import { fitText } from './textFit.js'

/** 每个有标题的边在基础 margin 外再留的一行文字空间。 */
export const AXIS_TITLE_ALLOWANCE = 24
export const AXIS_TITLE_FONT_SIZE = 12

export interface AxisTitles {
  readonly bottom?: string
  readonly left?: string
}

export interface FittedAxisTitle extends FittedText {
  /** 由完整标题决定；混排时沿用页面方向。 */
  readonly direction: 'ltr' | 'rtl' | undefined
}

export interface AxisTitleFit {
  readonly bottom: FittedAxisTitle | null
  readonly left: FittedAxisTitle | null
}

export interface AxisTitleEntry {
  readonly edge: 'bottom' | 'left'
  readonly text: string
}

export interface AxisTitleTargetBox {
  readonly x: number
  readonly y: number
  readonly width: number
  readonly height: number
}

/** 只在标题非空的那条边上增加固定空间，不读取或改写坐标轴标签布局。 */
export function addTitleAllowance(base: ChartMargin, titles: AxisTitles): ChartMargin {
  if (!titles.bottom && !titles.left)
    return base
  return {
    ...base,
    bottom: base.bottom + (titles.bottom ? AXIS_TITLE_ALLOWANCE : 0),
    left: base.left + (titles.left ? AXIS_TITLE_ALLOWANCE : 0),
  }
}

/** 读屏描述里的轴标题始终先底后左，并保留未截断的全文。 */
export function axisTitleEntries(
  titles: AxisTitles,
  entryText: (edge: 'bottom' | 'left', title: string) => string,
): AxisTitleEntry[] {
  const entries: AxisTitleEntry[] = []
  if (titles.bottom)
    entries.push({ edge: 'bottom', text: entryText('bottom', titles.bottom) })
  if (titles.left)
    entries.push({ edge: 'left', text: entryText('left', titles.left) })
  return entries
}

function fitAxisTitle(title: string, length: number): FittedAxisTitle | null {
  const fitted = fitText(title, length, AXIS_TITLE_FONT_SIZE)
  return fitted == null ? null : { ...fitted, direction: cutTextDirection(title) }
}

/** 底轴按绘图区宽度截断，左轴旋转前按绘图区高度截断。 */
export function fitAxisTitles(titles: AxisTitles, width: number, height: number): AxisTitleFit {
  return {
    bottom: titles.bottom ? fitAxisTitle(titles.bottom, width) : null,
    left: titles.left ? fitAxisTitle(titles.left, height) : null,
  }
}

export function bottomTitleY(margin: ChartMargin, height: number): number {
  return height + margin.bottom - AXIS_TITLE_ALLOWANCE / 2
}

export function leftTitleX(margin: ChartMargin): number {
  return -(margin.left - AXIS_TITLE_ALLOWANCE / 2)
}

/** HTML 提示目标的坐标相对 SVG 左上角，和 SVG 一样始终使用物理方向。 */
export function axisTitleTargetBox(
  edge: 'bottom' | 'left',
  fitted: FittedAxisTitle,
  margin: ChartMargin,
  width: number,
  height: number,
): AxisTitleTargetBox {
  if (edge === 'bottom') {
    return {
      x: margin.left + width / 2 - fitted.width / 2,
      y: margin.top + bottomTitleY(margin, height) - AXIS_TITLE_ALLOWANCE / 2,
      width: fitted.width,
      height: AXIS_TITLE_ALLOWANCE,
    }
  }
  return {
    x: margin.left + leftTitleX(margin) - AXIS_TITLE_ALLOWANCE / 2,
    y: margin.top + height / 2 - fitted.width / 2,
    width: AXIS_TITLE_ALLOWANCE,
    height: fitted.width,
  }
}
