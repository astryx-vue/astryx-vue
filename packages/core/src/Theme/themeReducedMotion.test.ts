/**
 * @file themeReducedMotion.test.ts
 * @input Theme with `motion.reducedMotion`, useReducesMotion and
 *   useStreamingText, on the client and in a server render
 * @output Checks that `'always'` marks the theme's root and `<html>`, reaches
 *   code that holds no element with the person's setting off, survives a
 *   nested theme, cannot be set in an adaptation rule, and that the server
 *   markup already shows the reduced result
 * @position Companion to motion/reducedMotionMark.test.ts, which covers the
 *   readers of the DOM mark
 */

import { mount } from '@vue/test-utils'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { createSSRApp, defineComponent, h } from 'vue'
import { renderToString } from 'vue/server-renderer'
import { useReducesMotion } from '../composables/internal/useReducesMotion.js'
import { useStreamingText } from '../composables/useStreamingText.js'
import { defineTheme } from './defineTheme.js'
import { resolveKnobs } from './motionKnobs.js'
import Theme from './Theme.vue'

const MARK = 'data-astryx-reduced-motion'

const still = defineTheme({ name: 'reduced-still', motion: { reducedMotion: 'always' } })
const moving = defineTheme({ name: 'reduced-moving', motion: { tempo: 1.2 } })
const following = defineTheme({ name: 'reduced-following', motion: { reducedMotion: 'system' } })

/** The person's Reduce Motion setting is off. */
beforeEach(() => {
  vi.stubGlobal('matchMedia', () => ({ matches: false, addEventListener: () => {}, removeEventListener: () => {} }))
})

afterEach(() => {
  vi.unstubAllGlobals()
  document.documentElement.removeAttribute(MARK)
  document.body.innerHTML = ''
})

const Reader = defineComponent({
  setup() {
    const reduces = useReducesMotion()
    return () => h('span', { 'data-reduces': String(reduces.value) })
  },
})

function under(themes: readonly (typeof still)[], inner: () => ReturnType<typeof h>) {
  return themes.reduceRight<() => ReturnType<typeof h>>(
    (child, theme) => () => h(Theme, { theme }, child),
    inner,
  )
}

function reads(...themes: (typeof still)[]): string | undefined {
  const wrapper = mount({ render: under(themes, () => h(Reader)) })
  const value = wrapper.find('span').attributes('data-reduces')
  wrapper.unmount()
  return value
}

describe('motion.reducedMotion', () => {
  it('resolves to \'always\' only when the theme sets it', () => {
    expect(resolveKnobs({ reducedMotion: 'always' }).reducedMotion).toBe('always')
    expect(resolveKnobs({ reducedMotion: 'system' }).reducedMotion).toBe('system')
    expect(resolveKnobs({}).reducedMotion).toBe('system')
    expect(resolveKnobs(undefined).reducedMotion).toBe('system')
  })

  it('marks the theme\'s root, and <html> for the root theme', () => {
    const wrapper = mount(Theme, { props: { theme: still }, attachTo: document.body })
    expect(wrapper.attributes()).toHaveProperty(MARK)
    expect(document.documentElement.hasAttribute(MARK)).toBe(true)
    wrapper.unmount()
    expect(document.documentElement.hasAttribute(MARK)).toBe(false)
  })

  it('writes no mark for \'system\' or the default', () => {
    for (const theme of [moving, following]) {
      const wrapper = mount(Theme, { props: { theme }, attachTo: document.body })
      expect(wrapper.attributes()).not.toHaveProperty(MARK)
      expect(document.documentElement.hasAttribute(MARK)).toBe(false)
      wrapper.unmount()
    }
  })

  it('carries through extends', () => {
    const child = defineTheme({ name: 'reduced-child', extends: still, motion: { tempo: 1.2 } })
    expect(resolveKnobs(child.axes?.motion).reducedMotion).toBe('always')
  })

  it('is refused in an adaptation rule', () => {
    expect(() => defineTheme({
      name: 'reduced-adapted',
      adaptations: { rules: [{ when: { width: { below: 'sm' } }, value: { motion: { reducedMotion: 'always' } as never } }] },
    })).toThrow(/reducedMotion is a theme-wide setting/)
  })
})

describe('code that holds no element under motion.reducedMotion', () => {
  it('reads \'always\' with the person\'s setting off', () => {
    expect(reads(still)).toBe('true')
  })

  it('keeps an ancestor theme\'s \'always\' under a nested theme', () => {
    expect(reads(still, moving)).toBe('true')
    expect(reads(still, following)).toBe('true')
  })

  it('lets a nested theme add \'always\'', () => {
    expect(reads(moving, still)).toBe('true')
  })

  it('leaves motion on under a theme that follows the setting', () => {
    expect(reads(moving)).toBe('false')
    expect(reads()).toBe('false')
  })

  it('streaming text shows the full text under \'always\', and reveals it progressively otherwise', () => {
    vi.stubGlobal('requestAnimationFrame', () => 1)
    vi.stubGlobal('cancelAnimationFrame', () => {})
    const Stream = defineComponent({
      setup() {
        const text = useStreamingText('Hello world', true)
        return () => h('p', text.value)
      },
    })
    const shown = (theme: typeof still): string => {
      const wrapper = mount({ render: under([theme], () => h(Stream)) })
      const text = wrapper.find('p').text()
      wrapper.unmount()
      return text
    }
    expect(shown(still)).toBe('Hello world')
    expect(shown(moving)).toBe('')
  })

  it('the server markup shows the full streaming text and the mark under \'always\'', async () => {
    const Stream = defineComponent({
      setup() {
        const text = useStreamingText('Hello world', true)
        return () => h('p', text.value)
      },
    })
    const html = await renderToString(createSSRApp({ render: under([still], () => h(Stream)) }))
    expect(html).toContain(MARK)
    expect(html).toContain('Hello world')
  })
})
