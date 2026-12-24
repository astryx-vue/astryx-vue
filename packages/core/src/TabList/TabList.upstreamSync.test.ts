import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { mount } from '@vue/test-utils'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { nextTick } from 'vue'
import Tab from './Tab.vue'
import TabList from './TabList.vue'

describe('tabList v0.7.33–v0.7.34 sync', () => {
  afterEach(() => {
    vi.restoreAllMocks()
    document.body.innerHTML = ''
  })

  it('reflects data-disabled on disabled tabs', () => {
    const wrapper = mount(TabList, {
      props: { value: 'a', role: 'tablist' },
      slots: {
        default: `
          <Tab value="a" label="Alpha" />
          <Tab value="b" label="Beta" :disabled="true" />
        `,
      },
      global: { components: { Tab } },
    })

    const tabs = wrapper.findAll('.astryx-tab')
    expect(tabs[0].attributes('data-disabled')).toBeUndefined()
    expect(tabs[1].attributes('data-disabled')).toBe('disabled')
  })

  it('shows scroll arrows on all devices and keeps indicator fade under reduced motion', () => {
    const css = readFileSync(resolve(import.meta.dirname, '../../styles/tab-list.css'), 'utf8')
    const scrollButtonBlock = css.match(/\.astryx-tab-scroll-button\s*\{[^}]*\}/)?.[0] ?? ''
    expect(scrollButtonBlock).toContain('display: inline-flex;')
    expect(scrollButtonBlock).not.toContain('display: none;')

    expect(css).toContain('transition-duration: 0s;')
    expect(css).toContain('min(var(--astryx-duration-fast, 130ms), 200ms)')
  })

  it('warns in dev when a non-tab child is added to a role="tablist" strip after mount', async () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
    const wrapper = mount(TabList, {
      attachTo: document.body,
      props: { value: 'a', role: 'tablist' },
      slots: { default: '<Tab value="a" label="Alpha" />' },
      global: { components: { Tab } },
    })

    const stranger = document.createElement('span')
    wrapper.get('.astryx-tab-list__strip').element.appendChild(stranger)
    await nextTick()
    await Promise.resolve()

    expect(warn).toHaveBeenCalledWith(expect.stringContaining('role="tablist" owns only tabs, but the strip contains a <span>'))
    wrapper.unmount()
  })
})
