import { afterEach, describe, expect, it, vi } from 'vitest'
import { measureLineClampTruncation } from './measureTruncation.js'

function rect(top: number, height: number): DOMRect {
  return { top, height, bottom: top + height, left: 0, right: 80, width: 80, x: 0, y: top } as DOMRect
}

type RangeProto = Range & {
  getClientRects?: () => DOMRectList
  getBoundingClientRect?: () => DOMRect
}

const proto = Range.prototype as RangeProto
const originalRects = proto.getClientRects
const originalBox = proto.getBoundingClientRect

afterEach(() => {
  proto.getClientRects = originalRects
  proto.getBoundingClientRect = originalBox
  vi.restoreAllMocks()
  document.body.style.transform = ''
  document.body.replaceChildren()
})

/**
 * 一个 80×40 布局像素、两行 20px 的截断框。`lines` 是 Range 给出的行矩形，
 * `boundingHeight` 是内容的外接高度，`screen` 是框在屏幕上的尺寸。
 */
function clampBox(
  lines: DOMRect[],
  boundingHeight: number,
  screen = { width: 80, height: 40 },
  layout = { width: 80, height: 40 },
): HTMLElement {
  const element = document.createElement('span')
  element.textContent = 'clamped text'
  document.body.append(element)
  vi.spyOn(element, 'getBoundingClientRect').mockReturnValue({
    top: 0,
    left: 0,
    right: screen.width,
    bottom: screen.height,
    width: screen.width,
    height: screen.height,
  } as DOMRect)
  vi.spyOn(element, 'clientHeight', 'get').mockReturnValue(layout.height)
  vi.spyOn(element, 'offsetHeight', 'get').mockReturnValue(layout.height)
  vi.spyOn(element, 'offsetWidth', 'get').mockReturnValue(layout.width)
  vi.spyOn(element, 'scrollHeight', 'get').mockReturnValue(layout.height)
  proto.getClientRects = () => lines as unknown as DOMRectList
  proto.getBoundingClientRect = () => rect(-2, boundingHeight)
  return element
}

describe('measureLineClampTruncation', () => {
  // 加大了点击区的链接上下各伸出 4px，内容外接高度 45px，但两行都在框里。
  it('does not count the block padding of an inline child as overflow', () => {
    const element = clampBox([rect(3, 14), rect(-2, 22), rect(23, 14)], 45)
    expect(measureLineClampTruncation(element)).toBe(false)
  })

  it('counts a line whose centre lies below the clamp', () => {
    const element = clampBox([rect(3, 14), rect(23, 14), rect(43, 14)], 60)
    expect(measureLineClampTruncation(element)).toBe(true)
  })

  it('counts clipped text in a box with no height as overflow', () => {
    const element = clampBox([rect(3, 14), rect(23, 14)], 40, { width: 80, height: 0 }, { width: 80, height: 0 })
    expect(measureLineClampTruncation(element)).toBe(true)
  })

  // 祖先缩放到 0.75：行矩形跟着缩小，布局尺寸不变。
  it('counts a line below the clamp inside a scaled ancestor', () => {
    const element = clampBox([rect(2.25, 10.5), rect(17.25, 10.5), rect(32.25, 10.5), rect(47.25, 10.5)], 55.5, { width: 60, height: 30 })
    expect(measureLineClampTruncation(element)).toBe(true)
  })

  it('keeps the content height comparison inside a rotated ancestor', () => {
    const element = clampBox([rect(3, 14), rect(-2, 22), rect(23, 14)], 45)
    document.body.style.transform = 'rotate(10deg)'
    expect(measureLineClampTruncation(element)).toBe(true)
  })

  it('keeps the content height comparison when the lines run upward', () => {
    const element = clampBox([rect(23, 14), rect(3, 14), rect(-17, 14)], 54)
    expect(measureLineClampTruncation(element)).toBe(true)
  })

  it('keeps the content height comparison when the axes scale unequally', () => {
    const element = clampBox([rect(3, 14), rect(-2, 22), rect(23, 14)], 45, { width: 85.7, height: 53.3 })
    expect(measureLineClampTruncation(element)).toBe(true)
  })

  it('does not count padding in a narrow box with a fractional width', () => {
    const element = clampBox([rect(3, 14), rect(-2, 22), rect(23, 14)], 45, { width: 20.45, height: 40 }, { width: 20, height: 40 })
    expect(measureLineClampTruncation(element)).toBe(false)
  })

  it('reads content that fits the box as not truncated', () => {
    const element = clampBox([rect(3, 14), rect(23, 14)], 40)
    expect(measureLineClampTruncation(element)).toBe(false)
  })
})
