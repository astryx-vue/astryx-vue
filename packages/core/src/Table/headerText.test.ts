import { describe, expect, it } from 'vitest'
import { defineComponent, h } from 'vue'
import { columnHeaderText, vnodeText } from './headerText.js'

/** 函数式列头读出的文字照页面上的样子连：行内标记不拆词，块和组件和旁边隔开。 */
describe('vnodeText', () => {
  it('joins inline markup with the text beside it', () => {
    expect(vnodeText(['un', h('b', 'like'), 'ly'])).toBe('unlikely')
    expect(vnodeText(['H', h('sub', '2'), 'O'])).toBe('H2O')
    expect(vnodeText([42, '%'])).toBe('42%')
  })

  it('keeps a block, a line break and a component apart from the text beside it', () => {
    expect(vnodeText([h('div', 'A'), h('div', 'B')])).toBe('A B')
    expect(vnodeText(['Total', h('br'), 'EUR'])).toBe('Total EUR')
    const Hint = defineComponent(() => () => h('span', 'hint'))
    expect(vnodeText(['Amount', h(Hint), 'EUR'])).toBe('Amount EUR')
  })

  it('keeps a block apart when an inline element holds it', () => {
    expect(vnodeText(['x', h('span', [h('div', 'A')]), 'y'])).toBe('x A y')
    expect(vnodeText(['x', h('span', ['a', h('div', 'B')]), 'y'])).toBe('xa B y')
  })

  it('adds no space where the text already has one', () => {
    expect(vnodeText(['Amount ', h('div', 'EUR')])).toBe('Amount EUR')
  })
})

describe('columnHeaderText', () => {
  it('reads a function header as it renders and falls back to the key', () => {
    expect(columnHeaderText({ key: 'amount', header: () => [h('span', 'Amount'), h('div', '(EUR)')] })).toBe('Amount (EUR)')
    expect(columnHeaderText({ key: 'amount', header: () => h('span') })).toBe('amount')
  })
})
