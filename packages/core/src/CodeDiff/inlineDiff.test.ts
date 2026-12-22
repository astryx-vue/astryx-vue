import { describe, expect, it } from 'vitest'
import { diffInlineRanges } from './inlineDiff.js'

describe('diffInlineRanges', () => {
  it('highlights changed words and bridges whitespace between adjacent changes', () => {
    const result = diffInlineRanges('const total = a b', 'const total = c d', 'word')
    expect(result.old).toEqual([[14, 17]])
    expect(result.new).toEqual([[14, 17]])

    const separated = diffInlineRanges('const total = a + b', 'const total = c + d', 'word')
    expect(separated.old).toEqual([[14, 15], [18, 19]])
    expect(separated.new).toEqual([[14, 15], [18, 19]])
  })

  it('supports character-level granularity and ignores whitespace-only edits', () => {
    const chars = diffInlineRanges('const foo = 1', 'const foobar = 1', 'char')
    expect(chars.old).toEqual([])
    expect(chars.new).toEqual([[9, 12]])

    const indent = diffInlineRanges('  const x = 1', '    const x = 1', 'word')
    expect(indent).toEqual({ old: [], new: [] })
  })

  it('returns empty ranges when lines are identical or unrelated', () => {
    expect(diffInlineRanges('same', 'same', 'word')).toEqual({ old: [], new: [] })
    expect(diffInlineRanges('alpha beta gamma', '12345 67890 zzzzz', 'word')).toEqual({ old: [], new: [] })
  })
})
