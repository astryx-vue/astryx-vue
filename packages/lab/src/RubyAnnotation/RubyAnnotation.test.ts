import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import RubyAnnotation from './RubyAnnotation.vue'
import { segmentsToText } from './segments.js'

const pinyin = [
  { text: '第', reading: 'dì' },
  { text: '一', reading: 'yī' },
  { text: '回', reading: 'huí' },
]

describe('rubyAnnotation', () => {
  it('按字符渲染 ruby、rp 与 rt 并设置 annotationLang', () => {
    const wrapper = mount(RubyAnnotation, {
      props: { segments: pinyin, annotationLang: 'zh-Latn' },
    })
    expect(wrapper.findAll('ruby')).toHaveLength(3)
    const rts = wrapper.findAll('rt')
    expect(rts.map(rt => rt.text())).toEqual(['dì', 'yī', 'huí'])
    rts.forEach(rt => expect(rt.attributes('lang')).toBe('zh-Latn'))
    expect(wrapper.findAll('rp').map(rp => rp.text())).toEqual(['(', ')', '(', ')', '(', ')'])
  })

  it('无 reading 的片段渲染为普通 span 文本', () => {
    const wrapper = mount(RubyAnnotation, {
      props: { segments: [{ text: '東京', reading: 'とうきょう' }, { text: '。' }] },
    })
    expect(wrapper.findAll('ruby')).toHaveLength(1)
    expect(wrapper.text()).toContain('。')
  })

  it('hasReadings 为 false 时退化为纯原文且无 ruby', () => {
    const wrapper = mount(RubyAnnotation, {
      props: { segments: pinyin, hasReadings: false },
    })
    expect(wrapper.find('ruby').exists()).toBe(false)
    expect(wrapper.attributes('data-readings')).toBeUndefined()
    expect(wrapper.text()).toBe('第一回')
  })

  it('annotationRatio 写入 --_astryx-ruby-ratio 自定义属性', () => {
    const wrapper = mount(RubyAnnotation, {
      props: { segments: pinyin, annotationRatio: 0.65 },
    })
    const rts = wrapper.findAll('rt')
    expect(rts).toHaveLength(3)
    rts.forEach(rt => expect(rt.attributes('style')).toContain('--_astryx-ruby-ratio: 0.65'))
  })

  it('根元素与每个 rt 携带 theme target 类名与 lang，且自定义 class 不重复', () => {
    const wrapper = mount(RubyAnnotation, {
      props: { segments: pinyin, lang: 'zh-Hans' },
      attrs: { class: 'custom-ruby' },
    })
    expect(wrapper.classes()).toContain('astryx-ruby-annotation')
    expect(wrapper.attributes('class')!.split(/\s+/).filter(c => c === 'custom-ruby')).toHaveLength(1)
    expect(wrapper.attributes('lang')).toBe('zh-Hans')
    expect(wrapper.attributes('data-readings')).toBe('true')
    wrapper.findAll('rt').forEach(rt => expect(rt.classes()).toContain('astryx-ruby-annotation-text'))
  })

  it('segmentsToText 精确拼接原文', () => {
    expect(segmentsToText(pinyin)).toBe('第一回')
  })
})
