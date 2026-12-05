/**
 * @file infinityAxes.ts
 * @input 行、列的数量，定长或按下标的尺寸，视口大小
 * @output 校验过的两条轴，以及滑块尺寸
 * @position lab TableInfinity 从选项到几何的那一段
 */
import type { ScrollGeometry } from './scrollWindow'
import { typicalSize } from './scrollWindow'

/** 所有项一个 CSS 像素尺寸，或者按从 0 计的下标给每一项的尺寸。 */
export type ItemSize = number | ((index: number) => number)

export const DEFAULT_MINIMUM_ROW_HEIGHT = 16
export const DEFAULT_MINIMUM_COLUMN_WIDTH = 24

export function validateAxis({ itemCount, itemHeight, viewportHeight }: ScrollGeometry): void {
  if (
    !Number.isInteger(itemCount)
    || itemCount < 1
    || itemCount > 1_000_000_000
    || !Number.isInteger(itemHeight)
    || itemHeight <= 0
    || itemHeight > 65_536
    || !Number.isInteger(viewportHeight)
    || viewportHeight <= 0
    || viewportHeight > 65_536
  ) {
    throw new RangeError('Table Infinity requires a positive count and fixed, whole-pixel geometry.')
  }
}

export function validateHeaderHeight(headerHeight: number): void {
  if (!Number.isInteger(headerHeight) || headerHeight <= 0 || headerHeight > 65_536)
    throw new RangeError('Table Infinity requires a positive whole-pixel header height.')
}

export function buildAxis(itemCount: number, size: ItemSize, minimum: number, viewportHeight: number): ScrollGeometry {
  if (typeof size === 'number')
    return { itemCount, itemHeight: size, viewportHeight }
  return {
    itemCount,
    itemHeight: typicalSize(itemCount, size, minimum),
    viewportHeight,
    itemSizes: { getSize: size, minimum },
  }
}

function sameGenerations(a: readonly unknown[], b: readonly unknown[]): boolean {
  return a.length === b.length && a.every((value, index) => Object.is(value, b[index]))
}

/**
 * 在代次变化之前一直沿用同一个尺寸函数，所以每次求值都新建的内联函数不会让轴重建。
 * `Object.is` 让 NaN 算同一个代次。
 */
export function createHeldSize(): (size: ItemSize, generations: readonly unknown[]) => ItemSize {
  let held: { size: ItemSize, generations: readonly unknown[] } | null = null
  return (size, generations) => {
    if (typeof size !== 'function' || held == null || typeof held.size !== 'function' || !sameGenerations(held.generations, generations)) {
      held = { size, generations }
      return size
    }
    return held.size
  }
}

export function thumbSize({ itemCount, itemHeight, viewportHeight }: ScrollGeometry): number {
  return Math.min(viewportHeight, Math.max(24, viewportHeight ** 2 / (itemCount * itemHeight)))
}
