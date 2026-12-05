/**
 * @file sheetDragMath.test.ts
 * @input A sheet body with a nested dialog and a control that pans on its own
 * @output Holds isInsideNestedLayer to which drags the sheet leaves alone: a
 *   nested layer's, and a control's that owns its vertical pan (a picker wheel)
 * @position Unit tests of sheetDragMath.ts
 */

import { describe, expect, it } from 'vitest'
import { isInsideNestedLayer, leavesNoPan } from './sheetDragMath'

function sheetBody(): HTMLElement {
  const body = document.createElement('div')
  body.innerHTML = `
    <p class="text">Text</p>
    <dialog><span class="in-dialog">Inside</span></dialog>
    <div data-astryx-owns-pan><div class="row">05</div></div>
  `
  return body
}

describe('isInsideNestedLayer', () => {
  it('leaves a picker wheel\'s pan to the wheel, as it leaves a nested dialog\'s', () => {
    const body = sheetBody()
    expect(isInsideNestedLayer(body.querySelector('.text'), body)).toBe(false)
    expect(isInsideNestedLayer(body.querySelector('.in-dialog'), body)).toBe(true)
    expect(isInsideNestedLayer(body.querySelector('.row'), body)).toBe(true)
  })

  it('stops at the sheet body: a mark above it does not count', () => {
    const outer = document.createElement('div')
    outer.setAttribute('data-astryx-owns-pan', '')
    const body = sheetBody()
    outer.append(body)
    expect(isInsideNestedLayer(body.querySelector('.text'), body)).toBe(false)
  })
})

describe('leavesNoPan', () => {
  function bodyWith(touchAction: string): { body: HTMLElement, row: Element } {
    const body = document.createElement('div')
    body.innerHTML = `<div style="touch-action: ${touchAction}"><span class="row">Row</span></div>`
    document.body.append(body)
    return { body, row: body.querySelector('.row') as Element }
  }

  it('is true under content that allows no one-finger pan', () => {
    for (const value of ['none', 'pinch-zoom']) {
      const { body, row } = bodyWith(value)
      expect(leavesNoPan(row, body)).toBe(true)
      body.remove()
    }
  })

  it('is false when the content allows a pan on either axis', () => {
    for (const value of ['auto', 'manipulation', 'pan-y', 'pan-x', 'pan-y pinch-zoom']) {
      const { body, row } = bodyWith(value)
      expect(leavesNoPan(row, body)).toBe(false)
      body.remove()
    }
  })

  it('stops at the body: the body and the surfaces above it do not count', () => {
    const outer = document.createElement('div')
    outer.style.touchAction = 'none'
    const body = document.createElement('div')
    body.style.touchAction = 'none'
    body.innerHTML = '<span class="row">Row</span>'
    outer.append(body)
    document.body.append(outer)
    expect(leavesNoPan(body.querySelector('.row'), body)).toBe(false)
    expect(leavesNoPan(body, body)).toBe(false)
    outer.remove()
  })
})
