// 实验包的每份样式表都由组件自己引入：只按需引入组件、不引 lab.css 的用户也能拿到样式。
import { readdirSync, readFileSync } from 'node:fs'
import { join, relative } from 'node:path'
import { describe, expect, it } from 'vitest'

const LAB = join(process.cwd(), 'packages/lab')
const STYLES = join(LAB, 'styles')

function sourceFiles(dir: string): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const path = join(dir, entry.name)
    if (entry.isDirectory())
      return entry.name === 'testing' ? [] : sourceFiles(path)
    return /\.(?:vue|ts)$/.test(entry.name) && !/\.test\.ts$/.test(entry.name) ? [path] : []
  })
}

const stylesheets = readdirSync(STYLES).filter(name => name.endsWith('.css'))
const sources = sourceFiles(join(LAB, 'src')).map(path => ({ path, text: readFileSync(path, 'utf8') }))

describe('实验包样式表', () => {
  it.each(stylesheets)('%s 有组件引入', (name) => {
    const importers = sources
      .filter(file => file.text.includes(`import '../../styles/${name}'`))
      .map(file => relative(LAB, file.path))
    expect(importers, `没有组件引入 styles/${name}`).not.toEqual([])
  })

  it('lab.css 收录全部样式表', () => {
    const entry = readFileSync(join(LAB, 'lab.css'), 'utf8')
    const missing = stylesheets.filter(name => !entry.includes(`@import './styles/${name}'`))
    expect(missing).toEqual([])
  })
})
