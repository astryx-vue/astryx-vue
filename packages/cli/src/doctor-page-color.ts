import type { DoctorCheck } from './commands/doctor.ts'
import type { SourceFile } from './project.ts'
import { readFileSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'

const RESET_STYLESHEET = /@astryx-vue\/core(?:\/(?:src|dist))?\/reset\.css(?:[?#)"'\s]|$)/
const THEME_STYLESHEET = /@astryx-vue\/themes\/([a-z0-9-]+)\.css(?:[?#)"'\s]|$)/g
const DARK_CLASS = /\.dark(?![\w-])|\[data-(?:theme|mode|color-scheme|color-mode|astryx-color-mode)\s*=\s*["']?dark["'\]\s]/i
const FIXED_SCHEME = /^(?:only\s+)?(?:light|dark)(?:\s+only)?$/i
const TWO_MODE_SCHEME = /color-scheme\s*:\s*light\s+dark\b/i
const GENERATED_STYLESHEET = /@generated|do not edit|sourceMappingURL/i

interface Place {
  path: string
  line: number
}

interface PageColorSignals {
  scheme: Place | null
  followsOs: Place | null
  darkClass: Place | null
  lightSurface: Place | null
}

export interface PageColorSchemeOptions {
  /** 项目根目录；未加载 reset.css 时，用来读取已安装的 `@astryx-vue/themes` CSS 判断是否为双模主题。 */
  cwd?: string
}

function readInstalledThemeCss(cwd: string, slug: string): string {
  let dir = resolve(cwd)
  for (;;) {
    for (const candidate of [
      join(dir, 'node_modules', '@astryx-vue', 'themes', slug, 'base.css'),
      join(dir, 'node_modules', '@astryx-vue', 'themes', `${slug}.css`),
    ]) {
      try {
        return readFileSync(candidate, 'utf8')
      }
      catch {
        // 文件不存在或不可读，继续查下一个候选或上一级目录。
      }
    }
    const parent = dirname(dir)
    if (parent === dir)
      return ''
    dir = parent
  }
}

function findTwoModeThemeLoad(files: readonly SourceFile[], cwd: string | undefined): { path: string, spec: string } | null {
  if (!cwd)
    return null
  const checked = new Map<string, boolean>()
  for (const file of files) {
    for (const match of file.text.matchAll(new RegExp(THEME_STYLESHEET.source, 'g'))) {
      const slug = match[1]!
      let isTwoMode = checked.get(slug)
      if (isTwoMode === undefined) {
        isTwoMode = TWO_MODE_SCHEME.test(readInstalledThemeCss(cwd, slug))
        checked.set(slug, isTwoMode)
      }
      if (isTwoMode)
        return { path: file.path, spec: `@astryx-vue/themes/${slug}.css` }
    }
  }
  return null
}

/**
 * A heuristic check for the mismatch between reset.css (or a two-mode theme
 * stylesheet declaring `color-scheme: light dark`) following the OS and an
 * application painting fixed light colors or switching on a dark class.
 * Only plain, hand-written CSS is inspected; ambiguous sources stay quiet.
 */
export function pageColorSchemeCheck(
  files: readonly SourceFile[],
  truncated: boolean,
  locale: 'en' | 'zh',
  options?: PageColorSchemeOptions,
): DoctorCheck | null {
  const reset = files.find(file => RESET_STYLESHEET.test(file.text))
  const loader = reset
    ? { path: reset.path, spec: 'reset.css' }
    : findTwoModeThemeLoad(files, options?.cwd)
  if (!loader)
    return null
  const zh = locale === 'zh'
  if (truncated) {
    return {
      id: 'page-color-scheme',
      status: 'info',
      detail: zh
        ? `找到了 ${loader.spec}，但源码文件太多，无法完整判断页面的 color-scheme。`
        : `${loader.spec} is loaded, but there are too many source files to judge the page color-scheme reliably.`,
    }
  }

  const signals = readPageColorSignals(files)
  const resetText = zh
    ? `${loader.path} 加载了 ${loader.spec}，页面默认跟随系统的明暗设置。`
    : `${loader.path} loads ${loader.spec}, so the page follows the OS light/dark setting.`
  if (signals.scheme) {
    return {
      id: 'page-color-scheme',
      status: 'ok',
      detail: zh
        ? `${where(signals.scheme)} 已声明页面的 color-scheme。`
        : `${where(signals.scheme)} sets the page's color-scheme.`,
    }
  }
  if (signals.darkClass) {
    return {
      id: 'page-color-scheme',
      status: 'warn',
      detail: zh
        ? `${resetText}应用却通过 dark class 换色（${where(signals.darkClass)}），系统深色时浅色表面上可能出现浅字。`
        : `${resetText} The app's colors switch on a dark class (${where(signals.darkClass)}), so OS dark mode can put light text on light surfaces.`,
      fix: zh
        ? '在样式引入后添加 `:where(html:not([data-astryx-color-mode])) { color-scheme: light; } html.dark { color-scheme: dark; }`，或给最外层 Theme 传入应用的 mode。'
        : 'Add `:where(html:not([data-astryx-color-mode])) { color-scheme: light; } html.dark { color-scheme: dark; }` after the imports, or pass the app mode to the root Theme.',
    }
  }
  if (signals.followsOs) {
    return {
      id: 'page-color-scheme',
      status: 'ok',
      detail: zh
        ? `${resetText}应用自己的颜色也会跟随系统（${where(signals.followsOs)}）。`
        : `${resetText} The app's own colors follow it too (${where(signals.followsOs)}).`,
    }
  }
  if (signals.lightSurface) {
    return {
      id: 'page-color-scheme',
      status: 'warn',
      detail: zh
        ? `${resetText}应用却画了固定浅色（${where(signals.lightSurface)}），系统深色时这些表面上可能出现浅字。`
        : `${resetText} The app paints fixed light colors (${where(signals.lightSurface)}), so OS dark mode can put light text on them.`,
      fix: zh
        ? '在样式引入后添加 `:where(html:not([data-astryx-color-mode])) { color-scheme: light; }`，或给最外层 Theme 传 `mode="light"`；要支持深色，就给这些颜色补 dark class 或 light-dark() 的深色值。'
        : 'Add `:where(html:not([data-astryx-color-mode])) { color-scheme: light; }` after the imports, or pass `mode="light"` to the root Theme. To support dark mode, give those colors a dark-class or light-dark() value.',
    }
  }
  return {
    id: 'page-color-scheme',
    status: 'ok',
    detail: zh
      ? '可读取的应用 CSS 里没有发现固定浅色或 dark class 换色。此检查不判断 Tailwind 类、Sass 或构建后的 CSS。'
      : 'No fixed light colors or dark-class color switching were found in readable app CSS. This heuristic does not inspect Tailwind classes, Sass, or built CSS.',
  }
}

function where(place: Place): string {
  return `${place.path}:${place.line}`
}

function readPageColorSignals(files: readonly SourceFile[]): PageColorSignals {
  const signals: PageColorSignals = { scheme: null, followsOs: null, darkClass: null, lightSurface: null }
  for (const file of files.filter(isReadableAppStylesheet)) {
    const text = withoutComments(file.text)
    for (const match of text.matchAll(/prefers-color-scheme\s*:\s*dark|light-dark\s*\(/gi))
      signals.followsOs ??= { path: file.path, line: lineAt(text, match.index) }
    for (const match of text.matchAll(new RegExp(DARK_CLASS.source, 'gi')))
      signals.darkClass ??= { path: file.path, line: lineAt(text, match.index) }

    for (const rule of cssRules(text)) {
      readScheme(rule, file, signals)
      if (inDarkScope(rule))
        continue
      for (const declaration of declarations(rule.body, /(?:^|;)\s*(--[\w-]+|background(?:-color)?)\s*:\s*([^;}]+)/gi)) {
        if (!signals.lightSurface && paintsFixedLightSurface(declaration.name, declaration.value)) {
          const at = rule.bodyStart + declaration.index + declaration.prefix.indexOf(declaration.name)
          signals.lightSurface = { path: file.path, line: lineAt(text, at) }
        }
      }
    }
  }
  for (const file of files) {
    const markup = markupScheme(file)
    if (markup)
      signals.scheme ??= markup
  }
  return signals
}

function isReadableAppStylesheet(file: SourceFile): boolean {
  return file.path.endsWith('.css')
    && !file.path.startsWith('public/')
    && !/(?:^|\/)(?:__tests__|__fixtures__|fixtures|\.storybook)\//.test(file.path)
    && !/\.(?:test|spec|stories)\.css$/.test(file.path)
    && !GENERATED_STYLESHEET.test(file.text.slice(0, 600))
}

interface CssRule {
  selector: string
  body: string
  bodyStart: number
  parents: string[]
}

/** Reads ordinary CSS rule boundaries while preserving source offsets. */
function cssRules(input: string): CssRule[] {
  const rules: CssRule[] = []
  const stack: { selector: string, bodyStart: number }[] = []
  let segmentStart = 0
  let quote = ''
  for (let index = 0; index < input.length; index++) {
    const char = input[index]!
    if (quote) {
      if (char === '\\')
        index++
      else if (char === quote)
        quote = ''
      continue
    }
    if (char === '"' || char === '\'') {
      quote = char
      continue
    }
    if (char === '{') {
      stack.push({ selector: input.slice(segmentStart, index).trim(), bodyStart: index + 1 })
      segmentStart = index + 1
    }
    else if (char === ';' && stack.length === 0) {
      segmentStart = index + 1
    }
    else if (char === '}') {
      const open = stack.pop()
      if (open?.selector && !open.selector.startsWith('@')) {
        rules.push({
          selector: open.selector,
          body: input.slice(segmentStart, index),
          bodyStart: segmentStart,
          parents: stack.map(parent => parent.selector),
        })
      }
      segmentStart = index + 1
    }
  }
  return rules
}

function readScheme(rule: CssRule, file: SourceFile, signals: PageColorSignals): void {
  if (signals.scheme || !rule.parents.every(parent => /^@layer\b/i.test(parent)))
    return
  if (!splitSelectors(rule.selector).some(isPageRoot))
    return
  for (const declaration of declarations(rule.body, /(?:^|;)\s*(color-scheme)\s*:\s*([^;}]+)/gi)) {
    if (FIXED_SCHEME.test(declaration.value.trim())) {
      const at = rule.bodyStart + declaration.index + declaration.prefix.indexOf(declaration.name)
      signals.scheme = { path: file.path, line: lineAt(file.text, at) }
      return
    }
  }
}

function splitSelectors(selector: string): string[] {
  const parts: string[] = []
  let start = 0
  let depth = 0
  for (let index = 0; index < selector.length; index++) {
    if (selector[index] === '(') {
      depth++
    }
    else if (selector[index] === ')') {
      depth--
    }
    else if (selector[index] === ',' && depth === 0) {
      parts.push(selector.slice(start, index))
      start = index + 1
    }
  }
  parts.push(selector.slice(start))
  return parts
}

function isPageRoot(selector: string): boolean {
  let value = selector.trim()
  for (let count = 0; count < 4; count++)
    value = value.replace(/:not\((?:[^()]|\([^()]*\))*\)/gi, '')
  return /^(?::root|html|:where\(\s*(?:html|:root)\s*\)|:is\(\s*(?:html|:root)\s*\))$/i.test(value)
}

interface Declaration {
  name: string
  value: string
  index: number
  prefix: string
}

function declarations(body: string, pattern: RegExp): Declaration[] {
  return [...body.matchAll(pattern)].map(match => ({
    name: match[1]!,
    value: match[2]!,
    index: match.index,
    prefix: match[0],
  }))
}

function inDarkScope(rule: CssRule): boolean {
  return [rule.selector, ...rule.parents].some(selector => DARK_CLASS.test(selector) || /prefers-color-scheme\s*:\s*dark/i.test(selector))
}

function paintsFixedLightSurface(name: string, value: string): boolean {
  if (/light-dark\s*\(/i.test(value))
    return false
  if (name.startsWith('--'))
    return isLightColorLiteral(value)
  const literals = value
    .replace(/\b(?:var|url)\([^)]*\)/gi, ' ')
    .match(/#[\da-f]{3,8}\b|rgba?\([^)]*\)|\bwhite\b/gi) ?? []
  return literals.some(isLightColorLiteral)
}

function isLightColorLiteral(literal: string): boolean {
  const color = literal.trim().toLowerCase()
  if (color === 'white')
    return true
  const rgb = color.startsWith('#') ? hexColor(color) : rgbColor(color)
  return rgb !== null && rgb.alpha >= 0.95 && luminance(rgb) >= 0.7
}

function hexColor(color: string): { rgb: number[], alpha: number } | null {
  const hex = color.slice(1)
  if (!/^(?:[\da-f]{3}|[\da-f]{4}|[\da-f]{6}|[\da-f]{8})$/.test(hex))
    return null
  const full = hex.length <= 4 ? [...hex].map(part => part + part).join('') : hex
  return {
    rgb: [0, 2, 4].map(offset => Number.parseInt(full.slice(offset, offset + 2), 16)),
    alpha: full.length === 8 ? Number.parseInt(full.slice(6), 16) / 255 : 1,
  }
}

function rgbColor(color: string): { rgb: number[], alpha: number } | null {
  if (!/^rgba?\([^)]*\)$/.test(color) || color.includes('%'))
    return null
  const values = color.slice(color.indexOf('(') + 1, -1).match(/-?\d*\.?\d+/g)?.map(Number) ?? []
  if (values.length !== 3 && values.length !== 4)
    return null
  return { rgb: values.slice(0, 3), alpha: values.length === 4 ? values[3]! : 1 }
}

function luminance(color: { rgb: number[] }): number {
  const [red, green, blue] = color.rgb.map((value) => {
    const channel = value / 255
    return channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4
  })
  return 0.2126 * red! + 0.7152 * green! + 0.0722 * blue!
}

const THEME_IMPORT = /import\s*\{[^}]*\bTheme\b[^}]*\}\s*from\s*['"]@astryx-vue\/core(?:\/Theme)?['"]/

function markupScheme(file: SourceFile): Place | null {
  const text = withoutComments(file.text)
  for (const match of text.matchAll(/<html\b[^>]*>/gi)) {
    if (/(?:data-astryx-color-mode|data-theme)\s*=\s*["'](?:light|dark)["']/i.test(match[0])
      || /:data-astryx-color-mode\s*=/i.test(match[0])
      || /style\s*=\s*["'][^"']*color-scheme\s*:\s*(?:only\s+)?(?:light|dark)(?:\s+only)?\s*[;"']/i.test(match[0])) {
      return { path: file.path, line: lineAt(text, match.index) }
    }
  }
  for (const match of text.matchAll(/<meta\b[^>]*>/gi)) {
    if (/name\s*=\s*["']color-scheme["']/i.test(match[0])
      && /content\s*=\s*["'](?:only\s+)?(?:light|dark)(?:\s+only)?["']/i.test(match[0])) {
      return { path: file.path, line: lineAt(text, match.index) }
    }
  }
  if (THEME_IMPORT.test(text)) {
    for (const match of text.matchAll(/<Theme\b[^>]*>/gi)) {
      const mode = /(?:\b|:)mode\s*=\s*(["'])(.*?)\1/i.exec(match[0])
      if (mode && mode[2] !== 'system')
        return { path: file.path, line: lineAt(text, match.index) }
    }
  }
  const scripted = /document\.documentElement(?:\.dataset\.astryxColorMode|\.setAttribute\(\s*["']data-astryx-color-mode)/.exec(text)
  return scripted ? { path: file.path, line: lineAt(text, scripted.index) } : null
}

function withoutComments(text: string): string {
  return text.replace(/\/\*[\s\S]*?\*\//g, comment => comment.replace(/[^\n]/g, ' '))
}

function lineAt(text: string, index: number): number {
  return text.slice(0, index).split('\n').length
}
