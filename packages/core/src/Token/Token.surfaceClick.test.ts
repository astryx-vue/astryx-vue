import { mount } from '@vue/test-utils'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { h } from 'vue'
import Token from './Token.vue'

afterEach(() => {
  document.body.innerHTML = ''
})

function click(element: Element): void {
  element.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true }))
}

describe('可点 token 的表面', () => {
  function mountClickable(endContent: () => ReturnType<typeof h>, onClick = vi.fn(), disabled = false) {
    const wrapper = mount(Token, {
      attachTo: document.body,
      props: { label: 'Tag', disabled },
      attrs: { onClick },
      slots: { icon: () => h('span', { class: 'icon' }, '*'), endContent },
    })
    return { wrapper, onClick }
  }

  it('点图标等不是控件的地方调用 click；点 token 自己的按钮只调用一次', () => {
    const { wrapper, onClick } = mountClickable(() => h('span', { class: 'plain' }, '2'))
    click(wrapper.get('.icon').element)
    click(wrapper.get('.plain').element)
    expect(onClick).toHaveBeenCalledTimes(2)
    click(wrapper.get('.astryx-token-action').element)
    expect(onClick).toHaveBeenCalledTimes(3)
  })

  it('停用后点表面不调用', () => {
    const { wrapper, onClick } = mountClickable(() => h('span', { class: 'plain' }, '2'), vi.fn(), true)
    click(wrapper.get('.icon').element)
    expect(onClick).not.toHaveBeenCalled()
  })

  it.each([
    ['展开摘要', () => h('details', [h('summary', { class: 'nested' }, 'Nested'), 'More'])],
    ['菜单勾选项', () => h('span', { 'class': 'nested', 'role': 'menuitemcheckbox', 'aria-checked': 'false' }, 'Nested')],
    ['可编辑的复选框', () => h('input', { class: 'nested', type: 'checkbox', ariaLabel: 'Nested' })],
    ['原生只读、没有 aria-readonly 的输入框', () => h('input', { class: 'nested', readonly: true, ariaLabel: 'Nested' })],
    ['给复选框命名的 label', () => h('label', { class: 'nested' }, [h('input', { type: 'checkbox' }), 'Nested'])],
  ])('点尾部插槽里的%s 不调用 click', (_name, endContent) => {
    const { wrapper, onClick } = mountClickable(endContent)
    click(wrapper.get('.nested').element)
    expect(onClick).not.toHaveBeenCalled()
  })

  it('点尾部插槽里标了 aria-readonly 的复选框照样调用 click，和它的按压点亮 token 一致', () => {
    const { wrapper, onClick } = mountClickable(() => h('input', { 'class': 'nested', 'type': 'checkbox', 'aria-readonly': 'true', 'readonly': true }))
    click(wrapper.get('.nested').element)
    expect(onClick).toHaveBeenCalledTimes(1)
  })
})

describe('又是链接又能删的 token 的表面', () => {
  function mountLink(endContent: () => ReturnType<typeof h>) {
    const onClick = vi.fn()
    const wrapper = mount(Token, {
      attachTo: document.body,
      props: { label: 'Tag', href: '/test', removable: true },
      attrs: { onClick },
      slots: { icon: () => h('span', { class: 'icon' }, '*'), endContent },
    })
    const link = wrapper.get('a.astryx-token-action').element
    const followed = vi.fn()
    link.addEventListener('click', (event) => {
      event.preventDefault()
      followed()
    })
    return { wrapper, onClick, followed }
  }

  it('点图标等不是控件的地方等于点链接', () => {
    const { wrapper, onClick, followed } = mountLink(() => h('span', { class: 'plain' }, '2'))
    click(wrapper.get('.icon').element)
    expect(followed).toHaveBeenCalledTimes(1)
    expect(onClick).toHaveBeenCalledTimes(1)
  })

  it.each([
    ['展开摘要', () => h('details', [h('summary', { class: 'nested' }, 'Nested'), 'More'])],
    ['菜单单选项', () => h('span', { 'class': 'nested', 'role': 'menuitemradio', 'aria-checked': 'false' }, 'Nested')],
    ['可编辑文字', () => h('span', { class: 'nested', contenteditable: '' }, 'Nested')],
  ])('点尾部插槽里的%s 既不跳转也不调用 click', (_name, endContent) => {
    const { wrapper, onClick, followed } = mountLink(endContent)
    click(wrapper.get('.nested').element)
    expect(followed).not.toHaveBeenCalled()
    expect(onClick).not.toHaveBeenCalled()
  })

  it('点删除按钮不跳转', () => {
    const { wrapper, onClick, followed } = mountLink(() => h('span', '2'))
    click(wrapper.get('button.astryx-token-remove').element)
    expect(followed).not.toHaveBeenCalled()
    expect(onClick).not.toHaveBeenCalled()
  })
})

describe('放在可点容器里的链接 token', () => {
  it('点表面时外层容器只收到一次点击', async () => {
    const outer = vi.fn()
    const wrapper = mount({
      render: () => h('div', { onClick: outer }, h(Token, { label: 'Tag', href: '#tag', removable: true }, {
        icon: () => h('span', { class: 'icon' }, '*'),
      })),
    }, { attachTo: document.body })
    const link = wrapper.get('a.astryx-token-action').element
    link.addEventListener('click', event => event.preventDefault())
    // Vue 会跳过挂载同一毫秒内冒泡上来的事件（invoker.attached 检查）。真实点击不会和挂载同一毫秒，
    // 这里先等过这一毫秒，否则转给链接的那一下点击有时到不了外层。
    await new Promise(resolve => setTimeout(resolve, 2))
    click(wrapper.get('.icon').element)
    expect(outer).toHaveBeenCalledTimes(1)
  })
})
