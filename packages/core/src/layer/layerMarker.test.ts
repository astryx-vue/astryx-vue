import { flushPromises, mount } from '@vue/test-utils'
import { afterEach, describe, expect, it } from 'vitest'
import { defineComponent, h } from 'vue'
import HoverCard from '../HoverCard/HoverCard.vue'
import Popover from '../Popover/Popover.vue'
import Tooltip from '../Tooltip/Tooltip.vue'

afterEach(() => {
  document.body.innerHTML = ''
})

/**
 * 浮层用 Teleport 挂到别处，触发器后面只留注释节点，不留元素。应用样式给一行里每个子元素都加样式
 * （例如 `.row > * { display: inline-flex; padding: 4px 8px }`）时，
 * 触发器后面不会多出一个占位、画出空白小块或撑宽页面的元素。
 */
function mountRow(overlay: () => ReturnType<typeof h>) {
  return mount(defineComponent({
    setup: () => () => h('div', { class: 'row' }, [overlay(), h('button', { type: 'button', class: 'next' }, 'Next')]),
  }), { attachTo: document.body })
}

function rowChildren(): string[] {
  return [...document.querySelector('.row')!.children].map(child => child.className)
}

describe('浮层在触发器后面不留占位元素', () => {
  it('popover 关着、开着，行里都只有触发器和下一项', async () => {
    mountRow(() => h(Popover, { label: 'Details' }, {
      default: () => h('button', { type: 'button' }, 'Open'),
      content: () => h('p', 'Body'),
    }))
    expect(rowChildren()).toEqual(['astryx-popover-trigger', 'next'])
    document.querySelector<HTMLButtonElement>('.astryx-popover-trigger button')!.click()
    await flushPromises()
    expect(document.querySelector('.astryx-popover')).not.toBeNull()
    expect(rowChildren()).toEqual(['astryx-popover-trigger', 'next'])
  })

  it('hoverCard 和 tooltip 的行里只有触发器和下一项', () => {
    mountRow(() => h(HoverCard, null, {
      default: () => h('a', { href: '#a' }, 'Ada'),
      content: () => h('p', 'Preview'),
    }))
    expect(rowChildren()).toHaveLength(2)
    expect(rowChildren()[1]).toBe('next')
    document.body.innerHTML = ''

    mountRow(() => h(Tooltip, { content: 'Hint' }, () => h('button', { type: 'button' }, 'Help')))
    expect(rowChildren()).toHaveLength(2)
    expect(rowChildren()[1]).toBe('next')
  })
})
