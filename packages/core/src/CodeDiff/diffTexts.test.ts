import { describe, expect, it } from 'vitest'
import { diffTexts } from './diffTexts.js'

describe('diffTexts', () => {
  it('handles added, deleted, renamed, and modified files', () => {
    const added = diffTexts({ before: null, after: 'a\nb\n', path: 'new.ts' })
    expect(added.status).toBe('added')
    expect(added.oldPath).toBeNull()
    expect(added.newPath).toBe('new.ts')
    expect(added.hunks[0].lines.every(line => line.kind === 'added')).toBe(true)

    const deleted = diffTexts({ before: 'a\nb\n', after: null, path: 'old.ts' })
    expect(deleted.status).toBe('deleted')
    expect(deleted.oldPath).toBe('old.ts')
    expect(deleted.newPath).toBeNull()
    expect(deleted.hunks[0].lines.every(line => line.kind === 'removed')).toBe(true)

    const renamed = diffTexts({ before: 'a\n', after: 'b\n', oldPath: 'from.ts', path: 'to.ts' })
    expect(renamed.status).toBe('renamed')
    expect(renamed.oldPath).toBe('from.ts')
    expect(renamed.newPath).toBe('to.ts')
  })

  it('normalizes CRLF, respects contextLines, and handles NaN contextLines', () => {
    const before = '1\r\n2\r\n3\r\n4\r\n5\r\n6\r\n7\r\n8\r\n'
    const after = '1\r\n2\r\nX\r\n4\r\n5\r\n6\r\n7\r\n8\r\n'
    const tight = diffTexts({ before, after, contextLines: 1 })
    expect(tight.hunks[0].lines).toHaveLength(4)
    expect(tight.hunks[0].lines.every(line => !line.content.includes('\r'))).toBe(true)

    const fallback = diffTexts({ before, after, contextLines: Number.NaN })
    expect(fallback.hunks[0].lines).toHaveLength(7)
  })

  it('marks very large changes as a replaced block', () => {
    const before = Array.from({ length: 6000 }, (_, i) => `old-${i}`).join('\n')
    const after = Array.from({ length: 6000 }, (_, i) => `new-${i}`).join('\n')
    const file = diffTexts({ before, after, path: 'big.ts' })
    expect(file.hunks).toHaveLength(1)
    expect(file.hunks[0].isReplacedBlock).toBe(true)
  })
})
