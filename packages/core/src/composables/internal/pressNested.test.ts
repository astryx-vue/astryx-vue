import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { installPressFeedback, PRESSED_ATTRIBUTE, resetPressFeedbackForTest } from './pressFeedback.js'
import { NESTED_PRESS_ATTRIBUTE } from './pressNested.js'
import {
  PRESS_ACTION_ATTRIBUTE,
  PRESS_CONTAINER_ATTRIBUTE,
  PRESS_CONTAINER_NATIVE,
  PRESS_DELEGATE_ATTRIBUTE,
  PRESSABLE_ATTRIBUTE,
  pressSurfaceAt,
} from './pressSurface.js'

let release: () => void = () => undefined

function el(tag: string, parent: Element, attributes: Record<string, string> = {}): HTMLElement {
  const element = document.createElement(tag)
  for (const [name, value] of Object.entries(attributes))
    element.setAttribute(name, value)
  parent.appendChild(element)
  return element
}

function pointer(element: Element, type: string, pointerType: string, button = 0): void {
  const event = new Event(type, { bubbles: true, cancelable: true })
  Object.assign(event, { button, clientX: 10, clientY: 10, pointerId: pointerType === 'mouse' ? 1 : 2, pointerType })
  element.dispatchEvent(event)
}

function container(parent: Element = document.body, value = ''): HTMLElement {
  return el('div', parent, { [PRESSABLE_ATTRIBUTE]: '', [PRESS_CONTAINER_ATTRIBUTE]: value })
}

beforeEach(() => {
  document.body.innerHTML = ''
  release = installPressFeedback()
})

afterEach(() => {
  release()
  resetPressFeedbackForTest()
  vi.unstubAllGlobals()
})

describe('鼠标和笔按在容器里别的控件上，容器的 :active 让开', () => {
  it.each(['mouse', 'pen'])('%s 按在嵌套按钮上：容器带上标记，抬手摘掉', (pointerType) => {
    const card = container()
    const button = el('button', card)
    pointer(button, 'pointerdown', pointerType)
    expect(card.hasAttribute(NESTED_PRESS_ATTRIBUTE)).toBe(true)
    expect(button.hasAttribute(NESTED_PRESS_ATTRIBUTE)).toBe(false)
    pointer(button, 'pointerup', pointerType)
    expect(card.hasAttribute(NESTED_PRESS_ATTRIBUTE)).toBe(false)
  })

  it('鼠标右键和中键同样让开，取消时摘掉', () => {
    const card = container()
    const button = el('button', card)
    pointer(button, 'pointerdown', 'mouse', 2)
    expect(card.hasAttribute(NESTED_PRESS_ATTRIBUTE)).toBe(true)
    pointer(button, 'pointercancel', 'mouse', 2)
    expect(card.hasAttribute(NESTED_PRESS_ATTRIBUTE)).toBe(false)
  })

  it('手指不写标记：手指的按压由控制器按同一条判断来画', () => {
    const card = container()
    const button = el('button', card)
    pointer(button, 'pointerdown', 'touch')
    expect(card.hasAttribute(NESTED_PRESS_ATTRIBUTE)).toBe(false)
  })

  it('按在容器表面或容器自己的动作上：容器照常画', () => {
    const card = container()
    const action = el('a', card, { href: '#', [PRESS_ACTION_ATTRIBUTE]: '' })
    const text = el('span', card)
    pointer(text, 'pointerdown', 'mouse')
    expect(card.hasAttribute(NESTED_PRESS_ATTRIBUTE)).toBe(false)
    pointer(action, 'pointerdown', 'mouse')
    expect(card.hasAttribute(NESTED_PRESS_ATTRIBUTE)).toBe(false)
  })

  it('嵌套的容器各判各的：按在里层卡片的按钮上，两层都让开；按在里层表面上，只有外层让开', () => {
    const outer = container()
    const inner = container(outer)
    inner.dataset.pressableContainer = 'true'
    const button = el('button', inner)
    const text = el('span', inner)
    pointer(button, 'pointerdown', 'mouse')
    expect(outer.hasAttribute(NESTED_PRESS_ATTRIBUTE)).toBe(true)
    expect(inner.hasAttribute(NESTED_PRESS_ATTRIBUTE)).toBe(true)
    pointer(button, 'pointerup', 'mouse')
    pointer(text, 'pointerdown', 'mouse')
    expect(outer.hasAttribute(NESTED_PRESS_ATTRIBUTE)).toBe(true)
    expect(inner.hasAttribute(NESTED_PRESS_ATTRIBUTE)).toBe(false)
  })

  it('没等到抬手的标记，在下一次按下时摘掉', () => {
    const card = container()
    const button = el('button', card)
    const text = el('span', card)
    pointer(button, 'pointerdown', 'mouse')
    pointer(text, 'pointerdown', 'mouse')
    expect(card.hasAttribute(NESTED_PRESS_ATTRIBUTE)).toBe(false)
  })
})

describe('列表行把原生控件都算作别的控件', () => {
  it('只读的输入框：行自己的点击不跑，行也不画按压', () => {
    const row = container(document.body, PRESS_CONTAINER_NATIVE)
    const input = el('input', row, { 'aria-readonly': 'true', 'readonly': '' })
    expect(pressSurfaceAt(input)).toBeNull()
    pointer(input, 'pointerdown', 'mouse')
    expect(row.hasAttribute(NESTED_PRESS_ATTRIBUTE)).toBe(true)
  })

  it('普通容器里只读的输入框不算别的控件', () => {
    const card = container()
    const input = el('input', card, { 'aria-readonly': 'true', 'readonly': '' })
    expect(pressSurfaceAt(input)).toBe(card)
  })
})

describe('行把点击转给的控件：按它整行只画一次', () => {
  function delegated(): { row: HTMLElement, link: HTMLElement, text: HTMLElement } {
    const row = container()
    const link = el('a', row, { href: '#', [PRESSABLE_ATTRIBUTE]: '', [PRESS_ACTION_ATTRIBUTE]: '', [PRESS_DELEGATE_ATTRIBUTE]: '' })
    const text = el('span', link)
    return { row, link, text }
  }

  it('指针的按压画在行上；按键的按压留在控件上', () => {
    const { row, link, text } = delegated()
    expect(pressSurfaceAt(text)).toBe(row)
    expect(pressSurfaceAt(text, false)).toBe(link)
  })

  it('手指按下：控制器点亮行，控件不亮', () => {
    const { row, link, text } = delegated()
    pointer(text, 'pointerdown', 'touch')
    expect(row.getAttribute(PRESSED_ATTRIBUTE)).toBe('on')
    expect(link.hasAttribute(PRESSED_ATTRIBUTE)).toBe(false)
  })

  it.each(['mouse', 'pen', 'touch'])('%s 按下：控件自己的 :active 让开，行照常画', (pointerType) => {
    const { row, link, text } = delegated()
    pointer(text, 'pointerdown', pointerType)
    expect(link.hasAttribute(NESTED_PRESS_ATTRIBUTE)).toBe(true)
    expect(row.hasAttribute(NESTED_PRESS_ATTRIBUTE)).toBe(false)
    pointer(text, 'pointerup', pointerType)
    expect(link.hasAttribute(NESTED_PRESS_ATTRIBUTE)).toBe(false)
  })

  it('行不可用或被按住时什么都不画；控件自己不可用时也不画', () => {
    const { row, link, text } = delegated()
    row.setAttribute('aria-disabled', 'true')
    expect(pressSurfaceAt(text)).toBeNull()
    row.removeAttribute('aria-disabled')
    link.setAttribute('aria-disabled', 'true')
    expect(pressSurfaceAt(text)).toBeNull()
  })
})
