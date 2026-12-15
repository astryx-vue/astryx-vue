import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import { defineComponent, nextTick, ref } from 'vue'
import { targetSelectors } from '../Theme/componentStyles.js'
import Tab from './Tab.vue'
import TabList from './TabList.vue'
import TabMenu from './TabMenu.vue'

const Harness = defineComponent({
  components: { Tab, TabList, TabMenu },
  setup() {
    const value = ref('home')
    return { value }
  },
  template: `
    <TabList v-model:value="value" role="tablist">
      <Tab value="home">Home</Tab>
      <TabMenu
        label="More"
        :options="[
          { value: 'archive', label: 'Archive' },
          { value: 'settings', label: 'Settings' },
        ]"
      />
    </TabList>
  `,
})

describe('tab menu', () => {
  it('takes theme styles written for tab-menu, never those written for tab', () => {
    const wrapper = mount(Harness, { attachTo: document.body })
    const trigger = wrapper.get('[data-tab-menu]').element
    const tab = wrapper.get('[data-tab-value="home"]').element
    for (const key of ['base', 'size:md']) {
      const selectors = targetSelectors('tab', key)
      expect(selectors.some(selector => tab.matches(selector)), key).toBe(true)
      expect(selectors.filter(selector => trigger.matches(selector)), key).toEqual([])
    }
    for (const selector of targetSelectors('tab-menu', 'base'))
      expect(trigger.matches(selector), selector).toBe(true)
    expect(trigger.querySelector('.astryx-tab-indicator')).not.toBeNull()
    wrapper.unmount()
  })

  it('draws its selected line in the primary icon color, where a tab\'s line takes the accent', () => {
    const css = (name: string) => readFileSync(resolve(__dirname, `../../styles/${name}.css`), 'utf8')
    const menuLine = css('tab-menu').match(/\.astryx-tab-menu \.astryx-tab__indicator\[data-selected\] \{([^}]*)\}/)?.[1]
    expect(menuLine).toMatch(/background-color:\s*var\(--astryx-color-icon-primary,/)
    const tabLine = css('tab-list').match(/\.astryx-tab__indicator\[data-selected\] \{([^}]*)\}/)?.[1]
    expect(tabLine).toMatch(/background-color:\s*var\(--astryx-color-accent,/)
  })

  it('collects overflow tabs in a radio menu', async () => {
    const wrapper = mount(Harness, { attachTo: document.body })
    const trigger = wrapper.get('[data-tab-menu]')
    expect(trigger.text()).toContain('More')
    expect(trigger.attributes('aria-haspopup')).toBe('menu')

    await trigger.trigger('click')
    await nextTick()
    const items = document.body.querySelectorAll('[role="menuitemradio"]')
    expect(items).toHaveLength(2)
    expect(items[0].getAttribute('aria-checked')).toBe('false')

    const settings = document.body.querySelectorAll('[role="menuitemradio"]')[1] as HTMLElement
    settings.click()
    await nextTick()
    expect(wrapper.vm.value).toBe('settings')
    expect(trigger.text()).toContain('Settings')
    expect(trigger.classes()).toContain('astryx-tab-menu--selected')
    wrapper.unmount()
  })

  it('forwards caller attributes to the trigger and keeps its own behaviour', async () => {
    const clicks: MouseEvent[] = []
    const wrapper = mount(defineComponent({
      components: { Tab, TabList, TabMenu },
      setup() {
        const value = ref('home')
        return { value, onClick: (event: MouseEvent) => clicks.push(event) }
      },
      template: `
        <TabList v-model:value="value" role="tablist">
          <Tab value="home">Home</Tab>
          <TabMenu data-testid="more" class="caller-class" label="More" :options="[{ value: 'archive', label: 'Archive' }]" @click="onClick" />
        </TabList>
      `,
    }), { attachTo: document.body })

    const trigger = wrapper.get('[data-tab-menu]')
    expect(trigger.attributes('data-testid')).toBe('more')
    expect(trigger.classes()).toContain('caller-class')

    await trigger.trigger('click')
    await nextTick()
    expect(clicks).toHaveLength(1)
    expect(trigger.attributes('aria-expanded')).toBe('true')
    wrapper.unmount()
  })

  it('moves from a tab onto the menu without selecting it', async () => {
    const wrapper = mount(Harness, { attachTo: document.body })
    await wrapper.get('[role="tab"]').trigger('keydown', { key: 'ArrowRight' })
    expect(wrapper.vm.value).toBe('home')
    expect(document.activeElement).toBe(wrapper.get('[data-tab-menu]').element)
    wrapper.unmount()
  })
})
