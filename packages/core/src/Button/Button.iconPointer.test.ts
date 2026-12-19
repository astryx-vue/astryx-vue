import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { mount } from '@vue/test-utils'
import { afterEach, describe, expect, it } from 'vitest'
import { defineComponent, h, nextTick, ref } from 'vue'
import IconButton from '../IconButton/IconButton.vue'
import Button from './Button.vue'

const buttonCss = readFileSync(resolve(__dirname, '../../styles/button.css'), 'utf8')

function rule(selector: string): string {
  const start = buttonCss.indexOf(selector)
  return buttonCss.slice(start, buttonCss.indexOf('}', start))
}

afterEach(() => {
  document.body.innerHTML = ''
})

describe('button icon pointer target', () => {
  it('keeps the icon box out of pointer hit testing while allowing an icon to opt back in', () => {
    expect(rule('.astryx-button__icon {')).toContain('pointer-events: none')
    // 后代自己的 auto 会覆盖继承来的 none，测试样式写在图标自身而不是按钮上。
    const wrapper = mount(Button, {
      attachTo: document.body,
      props: { label: 'Settings' },
      slots: { icon: () => h('svg', { class: 'own-pointer', style: { pointerEvents: 'auto' } }) },
    })
    expect((wrapper.get('svg.own-pointer').element as HTMLElement).style.pointerEvents).toBe('auto')
    wrapper.unmount()
  })

  it.each([
    ['Button', Button],
    ['IconButton', IconButton],
  ])('%s keeps a dynamic icon event target connected after the glyph changes', async (_name, component) => {
    const current = ref('first')
    const targets: Element[] = []
    const Host = defineComponent(() => () => h(component, {
      label: 'Settings',
      onClick: (event: MouseEvent) => targets.push(event.target as Element),
    }, component === Button
      ? { icon: () => h('svg', { key: current.value, class: current.value }) }
      : { default: () => h('svg', { key: current.value, class: current.value }) }))
    const wrapper = mount(Host, { attachTo: document.body })
    const first = wrapper.get('svg.first')
    await first.trigger('click')
    expect(targets.at(-1)).toBe(first.element)

    current.value = 'second'
    await nextTick()
    expect(first.element.isConnected).toBe(false)
    const second = wrapper.get('svg.second')
    await second.trigger('click')
    expect(targets.at(-1)).toBe(second.element)
    expect(second.element.isConnected).toBe(true)
    wrapper.unmount()
  })
})
