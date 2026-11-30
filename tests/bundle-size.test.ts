import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterEach, describe, expect, it } from 'vitest'
import { formatDelta, measureAll, measurePackage, renderReport } from '../scripts/bundle-size.mjs'

const tempRoots: string[] = []

function makePackage(root: string, dir: string, manifest: object, files: Record<string, string>) {
  const packageDir = join(root, 'packages', dir)
  mkdirSync(packageDir, { recursive: true })
  writeFileSync(join(packageDir, 'package.json'), JSON.stringify(manifest))
  for (const [path, content] of Object.entries(files)) {
    mkdirSync(join(packageDir, path, '..'), { recursive: true })
    writeFileSync(join(packageDir, path), content)
  }
  return packageDir
}

function tempRoot() {
  const root = mkdtempSync(join(tmpdir(), 'bundle-size-'))
  tempRoots.push(root)
  return root
}

afterEach(() => {
  for (const root of tempRoots.splice(0))
    rmSync(root, { recursive: true, force: true })
})

describe('measurePackage', () => {
  it('counts only shipped JS and CSS, leaving out types, maps and unlisted files', () => {
    const root = tempRoot()
    const packageDir = makePackage(root, 'core', { name: '@x/core', files: ['dist', 'styles.css', 'README.md'] }, {
      'dist/index.js': 'export const a = 1\n',
      'dist/Button/index.mjs': 'export const b = 2\n',
      'dist/index.d.ts': 'export declare const a: number\n',
      'dist/index.js.map': '{}',
      'dist/button.css': '.b{color:red}',
      'styles.css': '.a{color:blue}',
      'README.md': '# hi',
      'src/index.ts': 'export const a = 1\n',
    })
    const size = measurePackage(packageDir)
    expect(size.files).toBe(4)
    expect(size.js.raw).toBe('export const a = 1\n'.length + 'export const b = 2\n'.length)
    expect(size.css.raw).toBe('.b{color:red}'.length + '.a{color:blue}'.length)
    expect(size.js.gzip).toBeGreaterThan(0)
  })

  it('keys every public package by its name', () => {
    const root = tempRoot()
    makePackage(root, 'core', { name: '@x/core', files: ['dist'] }, { 'dist/index.js': 'x' })
    makePackage(root, 'private', { name: '@x/private', private: true, files: ['dist'] }, { 'dist/index.js': 'x' })
    expect(Object.keys(measureAll(root))).toEqual(['@x/core'])
  })
})

describe('report', () => {
  it('writes the change in KB and percent', () => {
    expect(formatDelta(2048, 1024)).toBe('+1.0 KB (+100.0%)')
    expect(formatDelta(512, 1024)).toBe('−0.5 KB (−50.0%)')
    expect(formatDelta(1024, 1024)).toBe('—')
    expect(formatDelta(1024, undefined)).toBe('新增')
  })

  it('compares with the base, and lists removed packages', () => {
    const size = (js: number, css: number) => ({ js: { raw: js, gzip: js }, css: { raw: css, gzip: css }, files: 1 })
    const report = renderReport({ '@x/core': size(2048, 1024) }, { '@x/core': size(1024, 1024), '@x/old': size(1, 1) })
    expect(report).toContain('| `@x/core` | 2.0 KB | +1.0 KB (+100.0%) | 1.0 KB | — |')
    expect(report).toContain('| `@x/old` | — | 已移除 | — | 已移除 |')
  })

  it('lists sizes alone when there is no base', () => {
    const report = renderReport({ '@x/core': { js: { raw: 1024, gzip: 1024 }, css: { raw: 0, gzip: 0 }, files: 1 } }, null)
    expect(report).toContain('没有找到 main 上的基线')
    expect(report).toContain('| `@x/core` | 1.0 KB |  | 0.0 KB |  |')
  })
})
