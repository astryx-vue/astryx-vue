import type { VNode } from 'vue'
import { h } from 'vue'

/**
 * 标注类标记（`referenceLine()`、`trendLine()`）画在线旁的标签牌，
 * 以及估算它的尺寸、把它夹进绘图区的工具。
 */

// 标签牌尺寸，和十字线的标签样式一致。
export const BADGE_H = 14
const BADGE_RX = 3
const LABEL_FONT_SIZE = 10
// 每个字形的大致宽度加两侧留白，用来估标签牌的宽度。
const LABEL_CHAR_W = 6.5
const LABEL_PAD = 12

export function clamp(v: number, lo: number, hi: number): number {
  return Math.max(lo, Math.min(v, hi))
}

/** 标签牌的估算宽度；没有标签就是 0。 */
export function labelWidth(label: string | undefined): number {
  return label ? label.length * LABEL_CHAR_W + LABEL_PAD : 0
}

/**
 * 标签牌，按左上角定位。调用方先把左上角夹进绘图区，所以横线、竖线、趋势线
 * 都能用同一套代码摆正。
 */
export function annotationLabel(x: number, topY: number, width: number, color: string, text: string): VNode {
  return h('g', { 'transform': `translate(${x},${topY})`, 'pointer-events': 'none' }, [
    h('rect', {
      'x': 0,
      'y': 0,
      width,
      'height': BADGE_H,
      'rx': BADGE_RX,
      'fill': 'var(--astryx-color-background-popover)',
      'fill-opacity': 0.85,
      'stroke': color,
      'stroke-width': 0.5,
    }),
    h('text', {
      'x': width / 2,
      'y': BADGE_H / 2,
      'dy': '0.35em',
      'text-anchor': 'middle',
      'font-size': LABEL_FONT_SIZE,
      'font-weight': 500,
      'fill': color,
    }, text),
  ])
}
