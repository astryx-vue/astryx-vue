import { describe, expect, it } from 'vitest'
import { readUnifiedDiff } from './readUnifiedDiff.js'
import { splitUnifiedDiff } from './splitUnifiedDiff.js'

describe('splitUnifiedDiff', () => {
  it('returns an empty array for non-diff text', () => {
    expect(splitUnifiedDiff('')).toEqual([])
    expect(splitUnifiedDiff('just some notes\nno diff here')).toEqual([])
  })

  it('splits a multi-file git diff with change types and line counts', () => {
    const patch = [
      'diff --git a/src/a.ts b/src/a.ts',
      'index 111..222 100644',
      '--- a/src/a.ts',
      '+++ b/src/a.ts',
      '@@ -1,2 +1,3 @@',
      ' const a = 1',
      '-const b = 2',
      '+const b = 3',
      '+const c = 4',
      'diff --git a/src/added.ts b/src/added.ts',
      'new file mode 100644',
      '--- /dev/null',
      '+++ b/src/added.ts',
      '@@ -0,0 +1 @@',
      '+export const ok = true',
      'diff --git a/src/old.ts b/src/old.ts',
      'deleted file mode 100644',
      '--- a/src/old.ts',
      '+++ /dev/null',
      '@@ -1 +0,0 @@',
      '-export const bye = true',
      'diff --git a/src/from.ts b/src/to.ts',
      'similarity index 100%',
      'rename from src/from.ts',
      'rename to src/to.ts',
      'diff --git a/assets/logo.png b/assets/logo.png',
      'Binary files a/assets/logo.png and b/assets/logo.png differ',
    ].join('\n')

    const files = splitUnifiedDiff(patch)
    expect(files).toHaveLength(5)
    expect(files[0]).toMatchObject({ path: 'src/a.ts', oldPath: 'src/a.ts', change: 'modified', added: 2, removed: 1 })
    expect(files[1]).toMatchObject({ path: 'src/added.ts', change: 'added', added: 1, removed: 0 })
    expect(files[1].oldPath).toBeUndefined()
    expect(files[2]).toMatchObject({ oldPath: 'src/old.ts', change: 'deleted', added: 0, removed: 1 })
    expect(files[2].path).toBeUndefined()
    expect(files[3]).toMatchObject({ oldPath: 'src/from.ts', path: 'src/to.ts', change: 'renamed', added: 0, removed: 0 })
    expect(files[4]).toMatchObject({ path: 'assets/logo.png', oldPath: 'assets/logo.png', change: 'binary', added: 0, removed: 0 })
    expect(files[0].patch).toContain('diff --git a/src/a.ts b/src/a.ts')
    expect(files[0].patch).toContain('+const c = 4')
  })

  it('decodes git quoted UTF-8 paths and stops at mail trailer', () => {
    const patch = [
      'diff --git "a/caf\\303\\251.md" "b/caf\\303\\251.md"',
      '--- "a/caf\\303\\251.md"',
      '+++ "b/caf\\303\\251.md"',
      '@@ -1 +1 @@',
      '-old',
      '+new',
      '-- ',
      '2.43.0',
    ].join('\n')

    const [entry] = readUnifiedDiff(patch)
    expect(entry.file.newPath).toBe('café.md')
    const [split] = splitUnifiedDiff(patch)
    expect(split.path).toBe('café.md')
    expect(split.patch).not.toContain('2.43.0')
  })

  it('keeps diff -ru command lines with their file and skips Only in lines', () => {
    const patch = [
      'Only in new: extra.txt',
      'diff -ru old/a.txt new/a.txt',
      '--- old/a.txt',
      '+++ new/a.txt',
      '@@ -1 +1 @@',
      '-one',
      '+two',
    ].join('\n')

    const [file] = splitUnifiedDiff(patch)
    expect(file.patch.startsWith('diff -ru old/a.txt new/a.txt')).toBe(true)
    expect(file.patch).not.toContain('Only in')
  })
})
