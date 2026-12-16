import { mount } from '@vue/test-utils'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { createSSRApp, defineComponent, h, nextTick, ref } from 'vue'
import { renderToString } from 'vue/server-renderer'
import { defineTheme } from '../Theme/defineTheme.js'
import Theme from '../Theme/Theme.vue'
import { useMediaQuery } from './useMediaQuery.js'

const still = defineTheme({ name: 'media-query-still', motion: { reducedMotion: 'always' } })
const moving = defineTheme({ name: 'media-query-moving', motion: { tempo: 1.2 } })

/** 按查询查表作答的 matchMedia，测试能看出 hook 实际问了哪条查询。 */
function stubAnswers(answers: Record<string, boolean>) {
  const matchMedia = vi.fn((query: string) => ({
    matches: answers[query] ?? false,
    media: query,
    addEventListener: () => {},
    removeEventListener: () => {},
  }))
  vi.stubGlobal('matchMedia', matchMedia)
  return matchMedia
}

function Probe(query: string) {
  return defineComponent({
    setup() {
      const matches = useMediaQuery(query)
      return () => h('span', String(matches.value))
    },
  })
}

function answer(query: string, theme?: typeof still): string {
  const probe = h(Probe(query))
  const wrapper = mount({ render: () => theme ? h(Theme, { theme }, () => probe) : probe })
  const text = wrapper.find('span').text()
  wrapper.unmount()
  return text
}

afterEach(() => {
  vi.unstubAllGlobals()
  document.documentElement.removeAttribute('data-astryx-reduced-motion')
})

describe('主题设了 reducedMotion: \'always\' 时的 useMediaQuery', () => {
  it('减少动效查询在设置关着时也匹配', () => {
    stubAnswers({ '(prefers-reduced-motion: reduce)': false })
    expect(answer('(prefers-reduced-motion: reduce)', still)).toBe('true')
  })

  it('不带值的写法也认，大小写和空格不论', () => {
    stubAnswers({})
    expect(answer(' ( Prefers-Reduced-Motion ) ', still)).toBe('true')
  })

  it('no-preference 查询不匹配', () => {
    stubAnswers({ '(prefers-reduced-motion: no-preference)': true })
    expect(answer('(prefers-reduced-motion: no-preference)', still)).toBe('false')
  })

  it('组合查询里别的特性照常决定', () => {
    const matchMedia = stubAnswers({ '(min-width: 0px) and (pointer: fine)': true })
    expect(answer('(prefers-reduced-motion: reduce) and (pointer: fine)', still)).toBe('true')
    expect(matchMedia).toHaveBeenCalledWith('(min-width: 0px) and (pointer: fine)')
  })

  it('不含减少动效特性的查询原样问', () => {
    const matchMedia = stubAnswers({ '(max-width: 768px)': false })
    expect(answer('(max-width: 768px)', still)).toBe('false')
    expect(matchMedia).toHaveBeenCalledWith('(max-width: 768px)')
  })

  it('主题之外、跟随设置的主题里，查询照旧', () => {
    stubAnswers({ '(prefers-reduced-motion: reduce)': false })
    expect(answer('(prefers-reduced-motion: reduce)')).toBe('false')
    expect(answer('(prefers-reduced-motion: reduce)', moving)).toBe('false')
  })

  it('主题切换时跟着改问的查询', async () => {
    stubAnswers({ '(prefers-reduced-motion: no-preference)': true })
    const theme = ref(still)
    const wrapper = mount({ render: () => h(Theme, { theme: theme.value }, () => h(Probe('(prefers-reduced-motion: no-preference)'))) })
    expect(wrapper.find('span').text()).toBe('false')
    theme.value = moving
    await nextTick()
    expect(wrapper.find('span').text()).toBe('true')
    wrapper.unmount()
  })

  it('服务端渲染也按主题作答，水合前后一致', async () => {
    vi.stubGlobal('matchMedia', undefined)
    const render = (query: string, theme: typeof still) =>
      renderToString(createSSRApp({ render: () => h(Theme, { theme }, () => h(Probe(query))) }))
    expect(await render('(prefers-reduced-motion: reduce)', still)).toContain('<span>true</span>')
    expect(await render('(prefers-reduced-motion: no-preference)', still)).toContain('<span>false</span>')
    expect(await render('(prefers-reduced-motion: reduce)', moving)).toContain('<span>false</span>')
  })
})
