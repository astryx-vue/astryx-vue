import { mount } from '@vue/test-utils'
import { afterEach, describe, expect, it } from 'vitest'
import { h } from 'vue'
import InternationalizationProvider from '../InternationalizationProvider/InternationalizationProvider.vue'
import MultiSelector from './MultiSelector.vue'

/**
 * labels 触发器把每个标签和 +N 各自隔开排：标签取自己的方向，+N 取语言的方向，
 * 两种方向的标签不会把逗号、数字拉进别人的一段。整段文字不变。
 */

const options = [
  { value: 'a', label: 'Alpha' },
  { value: 'b', label: 'בטא' },
  { value: 'c', label: 'Gamma' },
  { value: 'd', label: 'Delta' },
]

function mountLabels(modelValue: string[], props: Record<string, unknown> = {}, locale?: string) {
  const selector = () => h(MultiSelector, { label: 'Tags', options, modelValue, triggerDisplay: 'labels', ...props })
  return mount(locale == null ? { render: selector } : { render: () => h(InternationalizationProvider, { locale }, selector) }, { attachTo: document.body })
}

function value(): HTMLElement {
  return document.querySelector<HTMLElement>('.astryx-multi-selector-value')!
}

function items(): Array<{ text: string, dir: string | null }> {
  return Array.from(value().querySelectorAll<HTMLElement>(':scope > .astryx-text-isolate'))
    .map(item => ({ text: item.textContent ?? '', dir: item.getAttribute('dir') }))
}

afterEach(() => {
  document.body.innerHTML = ''
})

describe('multi selector labels trigger', () => {
  it('isolates each label in its own direction and keeps the locale\'s separators', () => {
    mountLabels(['a', 'b', 'c'])
    expect(value().textContent).toBe('Alpha, בטא, Gamma')
    expect(items()).toEqual([
      { text: 'Alpha', dir: 'ltr' },
      { text: 'בטא', dir: null },
      { text: 'Gamma', dir: 'ltr' },
    ])
  })

  it('puts the overflow count last, in the locale\'s direction', () => {
    mountLabels(['a', 'b', 'c', 'd'], { maxBadges: 2 })
    expect(value().textContent).toBe('Alpha, בטא, +2')
    expect(items().at(-1)).toEqual({ text: '+2', dir: 'ltr' })
  })

  it('gives a right-to-left locale\'s count its own direction', () => {
    mountLabels(['a', 'b', 'c', 'd'], { maxBadges: 1 }, 'he-IL')
    expect(items().at(0)).toEqual({ text: 'Alpha', dir: 'ltr' })
    expect(items().at(-1)?.dir).toBe('rtl')
  })

  it('shows formatValue as written', () => {
    mountLabels(['a', 'b'], { formatValue: () => 'Two tags' })
    expect(value().textContent).toBe('Two tags')
    expect(items()).toEqual([])
  })
})
