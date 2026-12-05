// @vitest-environment node
import { readdirSync, readFileSync, statSync } from 'node:fs'
import { join, relative, resolve } from 'node:path'
import { describe, expect, it } from 'vitest'

/**
 * 主题设了 `motion.reducedMotion: 'always'` 就等于用户打开了「减少动态效果」：
 * 样式里每条只认系统设置的 `@media (prefers-reduced-motion: reduce)` 规则，
 * 同一文件里都要有挂在主题标记 `[data-astryx-reduced-motion]` 下的同一条规则；
 * 脚本里每处读系统设置的地方，也要同时认主题。
 */

const root = resolve(__dirname, '..')
const MARK = '[data-astryx-reduced-motion]'
const PACKAGES = ['core', 'lab', 'charts', 'richtext']

/** 样式例外：文件 → 理由。 */
const STYLE_EXCEPTIONS: Record<string, string> = {}

/** 脚本例外：文件 → 理由。这些地方读系统设置，但不是在决定自己的动效。 */
const SCRIPT_EXCEPTIONS: Record<string, string> = {
  'packages/core/src/Theme/adaptationTypes.ts': '只是适配条件 `motion` 的类型注释，说明它对应哪条媒体查询',
  'packages/core/src/Theme/adaptations.ts': '把主题适配条件 `motion` 拼成媒体查询，本身就是在描述系统设置',
  'packages/core/src/keyboard/keyboardHeight.ts': '认的是安卓「移除动画」让 Chrome 分步报告键盘收起的现象，与主题无关',
  'packages/core/src/motion/engine/cssValues.ts': '动画器的系统设置读法；动画器在 channelText.ts 里与主题标记合起来用',
  'packages/core/src/motion/reducedMotionCss.ts': '样式里两条减少动效媒体查询的拼写常量，主题一侧由样式表自己的标记规则承担',
  'packages/core/src/gestures/haptics.ts': '只在注释里说明触感反馈不看减少动效',
}

function walk(dir: string, accept: (file: string) => boolean, out: string[] = []): string[] {
  for (const name of readdirSync(dir)) {
    if (name === 'node_modules' || name === 'dist')
      continue
    const path = join(dir, name)
    if (statSync(path).isDirectory())
      walk(path, accept, out)
    else if (accept(path))
      out.push(path)
  }
  return out
}

function stripComments(css: string): string {
  return css.replace(/\/\*[\s\S]*?\*\//g, match => match.replace(/\S/g, ' '))
}

function matchBrace(css: string, open: number): number {
  let depth = 0
  for (let i = open; i < css.length; i++) {
    if (css[i] === '{')
      depth++
    else if (css[i] === '}' && --depth === 0)
      return i
  }
  throw new Error('unbalanced braces')
}

function splitSelectors(prelude: string): string[] {
  const out: string[] = []
  let depth = 0
  let current = ''
  for (const char of prelude) {
    if (char === '(' || char === '[')
      depth++
    if (char === ')' || char === ']')
      depth--
    if (char === ',' && depth === 0) {
      out.push(current)
      current = ''
      continue
    }
    current += char
  }
  out.push(current)
  return out.map(selector => selector.replace(/\s+/g, ' ').trim()).filter(Boolean)
}

/** 一条只认系统设置的选择器在主题标记下应有的写法。 */
function markedSelector(selector: string): string {
  if (selector === ':root' || selector === 'html')
    return MARK
  return `:where(${MARK}) ${selector}`
}

/** 每个 `prefers-reduced-motion: reduce` 媒体块里的选择器。 */
function reducedMotionSelectors(css: string): string[] {
  const selectors: string[] = []
  const media = /@media\s[^{]*prefers-reduced-motion:\s*reduce[^{]*\{/g
  for (let match = media.exec(css); match != null; match = media.exec(css)) {
    const open = match.index + match[0].length - 1
    const body = css.slice(open + 1, matchBrace(css, open))
    const rule = /([^{}]+)\{[^{}]*\}/g
    for (let inner = rule.exec(body); inner != null; inner = rule.exec(body))
      selectors.push(...splitSelectors(inner[1]))
  }
  return selectors
}

/** 文件里出现过的所有选择器（规则前导按逗号拆开）。 */
function allSelectors(css: string): Set<string> {
  const selectors = new Set<string>()
  const prelude = /([^{};]+)\{/g
  for (let match = prelude.exec(css); match != null; match = prelude.exec(css))
    splitSelectors(match[1]).forEach(selector => selectors.add(selector))
  return selectors
}

/** 样式表里缺主题标记一侧的选择器。 */
function missingMarkedRules(source: string): string[] {
  const css = stripComments(source)
  const present = allSelectors(css)
  return reducedMotionSelectors(css).filter(selector => !present.has(markedSelector(selector)))
}

const styleFiles = PACKAGES.flatMap(pkg =>
  walk(join(root, 'packages', pkg), file =>
    (file.endsWith('.css') && !file.includes('/src/')) || /\.vue$/.test(file)),
).filter(file => readFileSync(file, 'utf8').includes('prefers-reduced-motion'))

const scriptFiles = PACKAGES.flatMap(pkg =>
  walk(join(root, 'packages', pkg, 'src'), file =>
    /\.(?:ts|vue)$/.test(file) && !/\.(?:test|spec)\.ts$/.test(file) && !/\/(?:testing|test-support)\//.test(file)),
).filter(file => /prefers-reduced-motion/.test(readFileSync(file, 'utf8')))

describe('主题的减少动效标记', () => {
  it('能找到要检查的样式表', () => {
    expect(styleFiles.length).toBeGreaterThan(40)
  })

  it.each(styleFiles.map(file => [relative(root, file)]))('%s 的每条减少动效规则都有主题标记一侧', (file) => {
    if (STYLE_EXCEPTIONS[file] != null)
      return
    expect(missingMarkedRules(readFileSync(join(root, file), 'utf8'))).toEqual([])
  })

  it.each(scriptFiles.map(file => [relative(root, file)]))('%s 读减少动效时同时认主题', (file) => {
    if (SCRIPT_EXCEPTIONS[file] != null)
      return
    const source = readFileSync(join(root, file), 'utf8')
    expect(source).toMatch(/\b(?:reducesMotion|useReducesMotion|themeReducesMotion|themeReducesMotionKey)\b/)
  })

  it('例外清单里的文件都还在，且确实读系统设置', () => {
    for (const file of [...Object.keys(STYLE_EXCEPTIONS), ...Object.keys(SCRIPT_EXCEPTIONS)])
      expect(readFileSync(join(root, file), 'utf8')).toContain('prefers-reduced-motion')
  })

  it('去掉主题标记一侧会被发现', () => {
    const css = `@layer x {
  @media (prefers-reduced-motion: reduce) {
    .a, .b { transition: none; }
  }
  @media (prefers-reduced-motion: reduce) and (pointer: coarse) {
    .c { animation: none; }
  }
  :where([data-astryx-reduced-motion]) .a { transition: none; }
  @media (pointer: coarse) {
    :where([data-astryx-reduced-motion]) .c { animation: none; }
  }
}`
    expect(missingMarkedRules(css)).toEqual(['.b'])
  })
})
