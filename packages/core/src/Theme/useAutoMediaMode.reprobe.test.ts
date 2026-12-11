import { mount } from '@vue/test-utils'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { defineComponent, h, nextTick, ref } from 'vue'
import { defineTheme } from './defineTheme.js'
import MediaTheme from './MediaTheme.vue'
import Theme from './Theme.vue'

// 背景测量只按主题和深浅模式决定何时重测，不解析整套 token：
// 只渲染 MediaTheme 的页面因此不会加载默认 token 表。
vi.mock('./dataTokens.js', () => {
  throw new Error('the backdrop measurement loaded the default token table')
})

const oneTheme = defineTheme({ name: 'one', tokens: {} })
const otherTheme = defineTheme({ name: 'other', tokens: {} })

/** 测量读到的文字色与 on-* 色，放在被测背景的上一层，让测量能得出结果。 */
const AMBIENT = {
  '--astryx-color-text-primary': '#171717',
  '--astryx-color-on-dark': '#ffffff',
  '--astryx-color-on-light': '#171717',
}

/** 数一数测量时插进去的隐藏探针。 */
function countProbes(): () => number {
  const createElement = document.createElement.bind(document)
  let probes = 0
  vi.spyOn(document, 'createElement').mockImplementation(
    (tag: string, options?: ElementCreationOptions) => {
      if (tag === 'span')
        probes += 1
      return createElement(tag, options)
    },
  )
  return () => probes
}

afterEach(() => {
  vi.restoreAllMocks()
})

describe('useAutoMediaMode 的重测时机', () => {
  it('主题或深浅模式变化时重测，两者都没变的重新渲染不重测', async () => {
    const theme = ref(oneTheme)
    const mode = ref<'light' | 'dark'>('light')
    const label = ref('a')
    const probes = countProbes()
    const wrapper = mount(defineComponent({
      render: () => h(Theme, { theme: theme.value, mode: mode.value }, {
        default: () => h('div', { style: AMBIENT }, [
          h('div', { 'style': { background: 'rgb(10, 19, 23)' }, 'data-label': label.value }, [
            h(MediaTheme, { mode: 'auto' } as never, () => h('i', label.value)),
          ]),
        ]),
      }),
    }), { attachTo: document.body })
    await nextTick()
    const first = probes()
    expect(first).toBeGreaterThan(0)

    label.value = 'b'
    await nextTick()
    await nextTick()
    expect(probes()).toBe(first)

    mode.value = 'dark'
    await nextTick()
    await nextTick()
    const afterMode = probes()
    expect(afterMode).toBeGreaterThan(first)

    theme.value = otherTheme
    await nextTick()
    await nextTick()
    expect(probes()).toBeGreaterThan(afterMode)
    wrapper.unmount()
  })
})
