/**
 * @file focus.test.ts
 * @input vitest (happy-dom)
 * @output 校验统一的 `isRendered` / `isVisiblyFocusable` 与 disabled `<fieldset>` 过滤在
 *   焦点陷阱、DropdownMenu 头尾区域、焦点返回和 BottomSheet 自动聚焦上保持一致
 */
import { enableAutoUnmount } from '@vue/test-utils'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { nextTick, ref } from 'vue'
import { focusSheetPanel } from '../BottomSheet/focusSheetPanel.js'
import { mountComposable } from '../composables/testing/mountComposable.js'
import { useFocusTrap } from '../composables/useFocusTrap.js'
import { tabbablesIn } from '../DropdownMenu/useMenuRegions.js'
import { getFocusables, isRendered } from './focus.js'
import { isLayerFocusStranded, restoreLayerFocus, trackLayerFocus } from './layerFocusReturn.js'

enableAutoUnmount(afterEach)

afterEach(() => {
  vi.restoreAllMocks()
  document.body.innerHTML = ''
})

function withoutCheckVisibility(fn: () => void): void {
  const proto = Element.prototype as { checkVisibility?: unknown }
  const descriptor = Object.getOwnPropertyDescriptor(proto, 'checkVisibility')
  const htmlProto = HTMLElement.prototype as { checkVisibility?: unknown }
  const htmlDescriptor = Object.getOwnPropertyDescriptor(htmlProto, 'checkVisibility')
  Object.defineProperty(proto, 'checkVisibility', { configurable: true, value: undefined })
  Object.defineProperty(htmlProto, 'checkVisibility', { configurable: true, value: undefined })
  try {
    fn()
  }
  finally {
    if (descriptor)
      Object.defineProperty(proto, 'checkVisibility', descriptor)
    else
      delete proto.checkVisibility
    if (htmlDescriptor)
      Object.defineProperty(htmlProto, 'checkVisibility', htmlDescriptor)
    else
      delete htmlProto.checkVisibility
  }
}

describe('isRendered', () => {
  it('excludes visibility: hidden and visibility: collapse even when checkVisibility ignores visibilityProperty', () => {
    const el = document.createElement('button')
    el.style.visibility = 'collapse'
    document.body.append(el)
    const stub = vi.fn(() => true)
    Object.defineProperty(el, 'checkVisibility', { configurable: true, value: stub })

    expect(isRendered(el)).toBe(false)
    expect(stub).toHaveBeenCalledWith({ visibilityProperty: true })

    el.style.visibility = 'hidden'
    expect(isRendered(el)).toBe(false)

    el.style.visibility = 'visible'
    expect(isRendered(el)).toBe(true)
  })

  it('walks computed display on ancestors without checkVisibility and keeps [hidden] overridden by author display', () => {
    withoutCheckVisibility(() => {
      const wrapper = document.createElement('div')
      wrapper.style.display = 'none'
      const inside = document.createElement('button')
      wrapper.append(inside)
      document.body.append(wrapper)
      expect(isRendered(inside)).toBe(false)

      const collapsed = document.createElement('button')
      collapsed.style.visibility = 'collapse'
      document.body.append(collapsed)
      expect(isRendered(collapsed)).toBe(false)

      const overridden = document.createElement('button')
      overridden.hidden = true
      overridden.style.display = 'inline-block'
      document.body.append(overridden)
      expect(isRendered(overridden)).toBe(true)
    })
  })

  it('treats closed popover ancestor as hidden when engine has layout, and shown without layout', () => {
    withoutCheckVisibility(() => {
      const popover = document.createElement('div')
      popover.setAttribute('popover', 'auto')
      popover.style.display = 'none'
      const btn = document.createElement('button')
      popover.append(btn)
      document.body.append(popover)

      // happy-dom reports layout boxes on documentElement, so display: none hides it.
      expect(isRendered(btn)).toBe(false)

      const spy = vi.spyOn(document.documentElement, 'getClientRects').mockReturnValue([] as unknown as DOMRectList)
      expect(isRendered(btn)).toBe(true)
      spy.mockRestore()
    })
  })
})

describe('disabled <fieldset> filtering', () => {
  it('excludes controls inside a disabled fieldset except those in its first direct <legend>', () => {
    const container = document.createElement('div')
    container.innerHTML = `
      <fieldset disabled>
        <legend><button id="in-first-legend">Legend Action</button></legend>
        <legend><button id="in-second-legend">Second Legend</button></legend>
        <button id="disabled-btn">Disabled</button>
        <input id="disabled-input" />
        <select id="disabled-select"></select>
        <textarea id="disabled-textarea"></textarea>
        <a id="link" href="#x">Link</a>
      </fieldset>
      <fieldset disabled>
        <div><legend><button id="nested-legend">Nested Legend</button></legend></div>
      </fieldset>
      <fieldset disabled>
        <legend><fieldset><button id="inside-first-legend-fieldset">Allowed</button></fieldset></legend>
      </fieldset>
    `
    document.body.append(container)

    const ids = getFocusables(container).map(el => el.id)
    expect(ids).toEqual(['in-first-legend', 'link', 'inside-first-legend-fieldset'])
  })
})

describe('focus callers share one rendered and disabled check', () => {
  it('useFocusTrap wraps over visibility: collapse and disabled fieldset controls', async () => {
    const container = document.createElement('div')
    container.innerHTML = `
      <button id="first">First</button>
      <button id="last">Last</button>
      <button id="collapsed" style="visibility: collapse">Collapsed</button>
      <fieldset disabled><button id="field-disabled">Field Disabled</button></fieldset>
    `
    document.body.append(container)
    mountComposable(() => useFocusTrap({ container: ref(container), isEnabled: true }))
    await nextTick()

    const last = container.querySelector<HTMLButtonElement>('#last')!
    last.focus()
    const event = new KeyboardEvent('keydown', { key: 'Tab', bubbles: true, cancelable: true })
    last.dispatchEvent(event)
    expect(event.defaultPrevented).toBe(true)
    expect(document.activeElement?.id).toBe('first')
  })

  it('dropdownMenu tabbablesIn skips visibility: collapse and disabled fieldset controls', () => {
    const region = document.createElement('div')
    region.innerHTML = `
      <button id="ok">OK</button>
      <button id="collapsed" style="visibility: collapse">Collapsed</button>
      <div style="display: none"><button id="hidden-ancestor">Hidden</button></div>
      <fieldset disabled><button id="fs-disabled">FS</button></fieldset>
    `
    document.body.append(region)
    expect(tabbablesIn(region).map(el => el.id)).toEqual(['ok'])
  })

  it('bottomSheet focusSheetPanel skips visibility: collapse data-autofocus candidate', () => {
    const dialog = document.createElement('dialog')
    dialog.open = true
    const panel = document.createElement('div')
    panel.tabIndex = -1
    const collapsed = document.createElement('input')
    collapsed.setAttribute('data-autofocus', '')
    collapsed.style.visibility = 'collapse'
    const visible = document.createElement('input')
    visible.setAttribute('data-autofocus', '')
    panel.append(collapsed, visible)
    dialog.append(panel)
    document.body.append(dialog)

    focusSheetPanel(panel, 'open', true)
    expect(document.activeElement).toBe(visible)
  })

  it('layerFocusReturn skips visibility: collapse opener candidate', () => {
    const opener = document.createElement('button')
    opener.style.visibility = 'collapse'
    const fallback = document.createElement('button')
    const layer = document.createElement('div')
    const layerBtn = document.createElement('button')
    layer.append(layerBtn)
    document.body.append(opener, fallback, layer)

    opener.focus()
    const record = trackLayerFocus({ getLayer: () => layer, opener })
    layerBtn.focus()
    expect(isLayerFocusStranded(record, layer)).toBe(true)
    expect(restoreLayerFocus(record, { layer, trigger: fallback })).toBe(true)
    expect(document.activeElement).toBe(fallback)
    record.stop()
  })
})
