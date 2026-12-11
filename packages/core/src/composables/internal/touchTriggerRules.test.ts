import { afterEach, describe, expect, it } from 'vitest'
import { tapLandsOnDisabledControl } from './touchTriggerRules.js'

afterEach(() => {
  document.body.innerHTML = ''
})

function tapped(html: string): Element {
  document.body.innerHTML = html
  return document.body.querySelector('[data-tapped]')!
}

describe('轻点落在禁用控件上', () => {
  it('禁用的可点容器里，点空白处算点到禁用控件', () => {
    expect(tapLandsOnDisabledControl(tapped(
      '<div data-pressable-container="true" aria-disabled="true"><span data-tapped>Card</span></div>',
    ))).toBe(true)
  })

  // 展开摘要、菜单勾选项 / 单选项和可编辑文字也是控件：禁用容器里可用的它们是最里层的控件。
  it.each([
    ['展开摘要', '<details><summary data-tapped>Notes</summary></details>'],
    ['菜单勾选项', '<span role="menuitemcheckbox" aria-checked="false"><span data-tapped>Pin</span></span>'],
    ['菜单单选项', '<span role="menuitemradio" aria-checked="false"><span data-tapped>Pin</span></span>'],
    ['可编辑文字', '<div contenteditable="true"><span data-tapped>Draft</span></div>'],
  ])('禁用容器里可用的%s 接走这一下', (_name, inner) => {
    expect(tapLandsOnDisabledControl(tapped(
      `<div data-pressable-container="true" aria-disabled="true">${inner}</div>`,
    ))).toBe(false)
  })
})
