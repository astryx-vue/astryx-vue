import { afterEach, describe, expect, it, vi } from 'vitest'
import { ancestorsAbove, focusedOutsideFrames, framesHolding, isFocusStrandedByHiding } from './drawerFrameFocus.js'

afterEach(() => {
  vi.restoreAllMocks()
  document.body.innerHTML = ''
})

/**
 * happy-dom 的 iframe 窗口没有 `frameElement`，`parent` 也不是上层窗口：照浏览器补上。
 * `frameElement` 传 null 时充当跨源嵌套，页面拿不到 iframe 元素，但还能顺着 `parent` 往上读。
 */
function linkFrame(frame: HTMLIFrameElement, frameElement: Element | null = frame): void {
  const view = frame.contentWindow!
  Object.defineProperty(view, 'frameElement', { configurable: true, get: () => frameElement })
  Object.defineProperty(view, 'parent', { configurable: true, get: () => window })
}

/** 上层页面放一个输入框，同源 iframe 里放一块带按钮的面板。 */
function framedSurface(frameElementVisible = true) {
  const frame = document.createElement('iframe')
  document.body.append(frame)
  linkFrame(frame, frameElementVisible ? frame : null)
  const doc = frame.contentDocument!
  const surface = doc.createElement('div')
  const inside = doc.createElement('button')
  surface.append(inside)
  doc.body.append(surface)
  const field = document.createElement('input')
  document.body.append(field)
  return { doc, frame, surface, inside, field }
}

describe('isFocusStrandedByHiding', () => {
  it('reads focus in the shadow root that holds the surface', () => {
    const host = document.createElement('div')
    document.body.append(host)
    const shadowRoot = host.attachShadow({ mode: 'open' })
    const surface = document.createElement('div')
    const inside = document.createElement('button')
    surface.append(inside)
    const sibling = document.createElement('button')
    shadowRoot.append(surface, sibling)
    inside.focus()
    expect(document.activeElement).toBe(host)
    expect(isFocusStrandedByHiding(surface)).toBe(true)
    sibling.focus()
    expect(isFocusStrandedByHiding(surface)).toBe(false)
  })

  it('reads the page that holds the frame', () => {
    const { doc, frame, surface, inside, field } = framedSurface()
    expect(framesHolding(doc)).toEqual([frame])
    inside.focus()
    expect(isFocusStrandedByHiding(surface)).toBe(true)
    field.focus()
    expect(isFocusStrandedByHiding(surface)).toBe(false)
  })

  it('reads a same-origin page above a page whose frame element it cannot reach', () => {
    const { doc, surface, inside, field } = framedSurface(false)
    expect(framesHolding(doc)).toEqual([])
    expect(ancestorsAbove(doc).map(ancestor => ancestor.doc)).toEqual([document])
    inside.focus()
    expect(isFocusStrandedByHiding(surface)).toBe(true)
    field.focus()
    expect(isFocusStrandedByHiding(surface)).toBe(false)
  })
})

describe('focusedOutsideFrames', () => {
  it('gives the top-page control that has focus outside the frames, and nothing while focus is in them', () => {
    const { doc, inside, field } = framedSurface()
    const frames = framesHolding(doc)
    inside.focus()
    expect(focusedOutsideFrames(frames)).toBeNull()
    field.focus()
    expect(focusedOutsideFrames(frames)).toBe(field)
  })

  it('reads down through an open shadow root on the page', () => {
    const { doc, inside } = framedSurface()
    const host = document.createElement('div')
    document.body.append(host)
    const control = document.createElement('button')
    host.attachShadow({ mode: 'open' }).append(control)
    inside.focus()
    control.focus()
    expect(focusedOutsideFrames(framesHolding(doc))).toBe(control)
  })
})
