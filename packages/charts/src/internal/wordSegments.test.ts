import { afterEach, describe, expect, it, vi } from 'vitest'
import { breakUnits } from './wordSegments.js'

afterEach(() => {
  vi.unstubAllGlobals()
})

const texts = (text: string, locale = 'en') => breakUnits(text, locale).map(unit => unit.text)

describe('breakUnits', () => {
  it('带空格文本只在空格处切分', () => {
    expect(breakUnits('North  America West', 'en')).toEqual([
      { text: 'North', spaceBefore: false },
      { text: 'America', spaceBefore: true },
      { text: 'West', spaceBefore: true },
    ])
  })

  it('前导空格通过 spaceBefore 保留', () => {
    expect(breakUnits('  Alpha Beta', 'en')).toEqual([
      { text: 'Alpha', spaceBefore: true },
      { text: 'Beta', spaceBefore: true },
    ])
  })

  it('连字符单词保持完整不拆开', () => {
    expect(texts('Year-over-year growth')).toEqual([
      'Year-over-year',
      'growth',
    ])
  })

  it('按 locale 切分中文词并可完整还原原文', () => {
    const sample = '数据分析平台管理'
    const units = texts(sample, 'zh')
    expect(units.length).toBeGreaterThan(1)
    expect(units.join('')).toBe(sample)
  })

  it('按 locale 切分日文词', () => {
    expect(texts('製品カテゴリー管理', 'ja')).toEqual([
      '製品',
      'カテゴリー',
      '管理',
    ])
  })

  it('按 locale 切分泰文词而不是逐字符拆开', () => {
    expect(texts('สวัสดีครับ', 'th')).toEqual(['สวัสดี', 'ครับ'])
  })

  it('印地文带空格短语按空格切分并保留完整词', () => {
    const sample = 'भारत विश्लेषण मंच'
    expect(texts(sample, 'hi')).toEqual(['भारत', 'विश्लेषण', 'मंच'])
  })

  it('emoji 序列保持完整且与空格边界一致', () => {
    expect(texts('Sales 🚀🎉 Q4', 'en')).toEqual(['Sales', '🚀🎉', 'Q4'])
    const mixed = texts('製品🚀管理', 'ja')
    expect(mixed.join('')).toBe('製品🚀管理')
    expect(mixed).toContain('🚀')
  })

  it('无空格文本中的拉丁词保持完整', () => {
    const units = texts('iPhone用ケース', 'ja')
    expect(units).toContain('iPhone')
    expect(units.join('')).toBe('iPhone用ケース')
  })

  it('按首尾码位合并片段并正确处理代理对', () => {
    expect(texts('\u{2000B}abc', 'zh')).toEqual(['\u{2000B}', 'abc'])
    expect(texts('abc\u{2000B}', 'zh')).toEqual(['abc', '\u{2000B}'])
    expect(texts('漢abc-def-ghi字', 'zh')).toEqual(['漢', 'abc-def-ghi', '字'])
    expect(texts('製品iPhone15カテゴリー', 'ja')).toEqual([
      '製品',
      'iPhone15',
      'カテゴリー',
    ])
  })

  it('长拉丁片段只扫描常数遍避免二次复杂度', () => {
    const text = `漢${'abc-'.repeat(2000)}`
    const from = Array.from
    let walked = 0
    const spy = vi.spyOn(Array, 'from').mockImplementation(((
      source: unknown,
      ...rest: unknown[]
    ) => {
      if (typeof source === 'string')
        walked += source.length
      return (from as (...args: unknown[]) => unknown[])(source, ...rest)
    }) as typeof Array.from)
    try {
      const pieces = texts(text, 'zh')
      expect(pieces).toEqual(['漢', 'abc-'.repeat(2000)])
    }
    finally {
      spy.mockRestore()
    }
    expect(walked).toBeLessThan(4 * text.length)
  })

  it('空字符串返回空数组', () => {
    expect(breakUnits('', 'en')).toEqual([])
  })

  it('非法 locale 安全回退而不抛错', () => {
    const sample = '製品管理'
    const units = texts(sample, 'not-a-valid-locale-!!!')
    expect(units.join('')).toBe(sample)
  })

  describe('没有词切分器时', () => {
    function stubWithoutSegmenter() {
      vi.stubGlobal('Intl', {})
    }

    it('仅无空格书写系统按字符切分', () => {
      stubWithoutSegmenter()
      expect(texts('製品', 'ja')).toEqual(['製', '品'])
    })

    it('带空格文本与混排拉丁词仍保持完整', () => {
      stubWithoutSegmenter()
      expect(texts('Year-over-year growth')).toEqual([
        'Year-over-year',
        'growth',
      ])
      expect(texts('iPhone用', 'ja')).toEqual(['iPhone', '用'])
    })

    it('保留基字符与其组合音标在同一片段', () => {
      stubWithoutSegmenter()
      expect(texts('か\u3099き', 'ja')).toEqual(['か\u3099', 'き'])
    })
  })

  describe('完全没有 Intl.Segmenter 时', () => {
    async function loadWithoutSegmenter() {
      vi.resetModules()
      vi.stubGlobal('Intl', {})
      return import('./wordSegments.js')
    }

    afterEach(() => {
      vi.resetModules()
    })

    it('按码位切分无空格文本', async () => {
      const fallback = await loadWithoutSegmenter()
      const pieces = (text: string) => fallback.breakUnits(text, 'ja').map(unit => unit.text)
      expect(pieces('製品')).toEqual(['製', '品'])
      expect(pieces('か\u3099き')).toEqual(['か', '\u3099', 'き'])
      expect(pieces('iPhone用')).toEqual(['iPhone', '用'])
    })
  })
})
