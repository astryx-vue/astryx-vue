import type { ChatComposerTrigger } from '@astryx-vue/core'
import { InternationalizationProvider } from '@astryx-vue/core'
import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import { defineComponent, h } from 'vue'
import { useAgentCommandTrigger } from './useAgentCommandTrigger.js'

const agents = [{ command: 'ask', name: 'Helper', description: 'Answers questions' }]

function renderMenuRow(locale: string): string {
  let trigger: ChatComposerTrigger | null = null
  const Probe = defineComponent({
    setup() {
      const menu = useAgentCommandTrigger(agents)
      return () => {
        trigger = menu.value
        return h('div', [trigger?.renderItem?.({ id: 'ask', label: '/ask', auxiliaryData: agents[0] })])
      }
    },
  })
  const wrapper = mount(InternationalizationProvider, {
    props: { locale },
    slots: { default: () => h(Probe) },
  })
  const text = wrapper.text()
  wrapper.unmount()
  return text
}

describe('agent command menu', () => {
  it('words each row through the catalog', () => {
    const english = renderMenuRow('en')
    expect(english).toContain('/ask <prompt>')
    expect(english).toContain('Helper · Answers questions')
    expect(renderMenuRow('zh-CN')).toContain('/ask <提问>')
  })
})
