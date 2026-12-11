import { afterEach, describe, expect, it, vi } from 'vitest'
import { isLayerFocusStranded, restoreLayerFocus, trackLayerFocus } from './layerFocusReturn.js'

afterEach(() => {
  document.body.replaceChildren()
  vi.restoreAllMocks()
})

function setup() {
  const opener = document.createElement('button')
  opener.textContent = 'Open'
  const layer = document.createElement('div')
  const inside = document.createElement('input')
  layer.append(inside)
  const other = document.createElement('input')
  document.body.append(opener, layer, other)
  opener.focus()
  const record = trackLayerFocus({ getLayer: () => layer })
  inside.focus()
  return { opener, layer, inside, other, record }
}

describe('layer focus return', () => {
  it('焦点正从层里移到层外的控件时关闭，不算被困住', () => {
    const { layer, inside, other, record } = setup()
    let stranded: boolean | null = null
    // 在层里控件的 blur 里关闭：这时焦点还没落到下一个控件上。
    inside.addEventListener('blur', () => {
      stranded = isLayerFocusStranded(record, layer)
    })
    other.focus()
    expect(stranded).toBe(false)
    expect(document.activeElement).toBe(other)
    record.stop()
  })

  it('焦点掉到 body 上时仍然算被困住', () => {
    const { layer, inside, record } = setup()
    inside.blur()
    expect(isLayerFocusStranded(record, layer)).toBe(true)
    record.stop()
  })

  it('归还焦点后把被滚走的 Tab 停靠点打开者滚到刚好看见', () => {
    const { opener, layer, record } = setup()
    const reveal = vi.fn()
    opener.scrollIntoView = reveal
    layer.remove()
    expect(restoreLayerFocus(record, { layer })).toBe(true)
    expect(document.activeElement).toBe(opener)
    expect(reveal).toHaveBeenCalledWith({ block: 'nearest', inline: 'nearest' })
    record.stop()
  })

  it('不是 Tab 停靠点的打开者不滚', () => {
    const main = document.createElement('main')
    main.tabIndex = -1
    const layer = document.createElement('div')
    const inside = document.createElement('button')
    layer.append(inside)
    document.body.append(main, layer)
    main.focus()
    const record = trackLayerFocus({ getLayer: () => layer })
    inside.focus()
    const reveal = vi.fn()
    main.scrollIntoView = reveal
    layer.remove()
    expect(restoreLayerFocus(record, { layer })).toBe(true)
    expect(document.activeElement).toBe(main)
    expect(reveal).not.toHaveBeenCalled()
    record.stop()
  })
})

describe('shadow root 里的层', () => {
  function setupShadow() {
    const opener = document.createElement('button')
    const host = document.createElement('div')
    document.body.append(opener, host)
    const shadow = host.attachShadow({ mode: 'open' })
    const layer = document.createElement('div')
    const first = document.createElement('input')
    const second = document.createElement('input')
    layer.append(first, second)
    shadow.append(layer)
    opener.focus()
    const record = trackLayerFocus({ getLayer: () => layer, readsComposedPath: true })
    first.focus()
    return { layer, first, second, record }
  }

  /** 浏览器把 relatedTarget 交给文档那一层时换成 shadow 宿主；happy-dom 不做这一步，这里照浏览器的样子给。 */
  function blurWithin(from: HTMLElement, to: HTMLElement): void {
    const host = (from.getRootNode() as ShadowRoot).host
    const event = new FocusEvent('blur', { composed: true })
    Object.defineProperty(event, 'relatedTarget', {
      get(this: FocusEvent) {
        return this.currentTarget === document ? host : to
      },
    })
    from.dispatchEvent(event)
  }

  it('焦点在层里两个控件之间移动时关闭，仍算被困住，焦点要归还', () => {
    const { layer, first, second, record } = setupShadow()
    let stranded: boolean | null = null
    // 抽屉的判断读装着它的 shadow root 的焦点（drawerFrameFocus.ts），这里照着写。
    const focusInLayer = (current: HTMLElement) => current.contains((current.getRootNode() as ShadowRoot).activeElement)
    first.addEventListener('blur', () => {
      stranded = isLayerFocusStranded(record, layer, focusInLayer)
    })
    blurWithin(first, second)
    expect(stranded).toBe(true)
    record.stop()
  })
})
