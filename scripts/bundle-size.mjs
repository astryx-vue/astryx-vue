// 统计各发布包产物的体积，并和基线对比，给 PR 看包体积变化。
//
// 只数 package.json `files` 里会发出去的 .js/.mjs/.css（不含 .d.ts、.map），
// 每个文件单独 gzip 后求和。这不是用户打包后的真实体积，但同一口径前后对比，
// 足以看出一次改动让某个包胖了还是瘦了。
//
// 用法：
//   node scripts/bundle-size.mjs --out size.json                 量一次，写 JSON
//   node scripts/bundle-size.mjs --out size.json --base base.json 再和基线对比，输出 Markdown
// 设置了 GITHUB_STEP_SUMMARY 时，对比表格同时写进运行摘要。只报告，不拦截。

import { appendFileSync, existsSync, readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import process from 'node:process'
import { fileURLToPath } from 'node:url'
import { gzipSync } from 'node:zlib'
import { listPublicPackages } from './list-public-packages.mjs'

const ROOT = dirname(dirname(fileURLToPath(import.meta.url)))
const MEASURED = /\.(?:m?js|css)$/
const SKIPPED = /\.d\.[cm]?ts$|\.map$/

/** 一个目录下所有要统计的文件（递归）。 */
function walk(path) {
  if (!existsSync(path))
    return []
  if (statSync(path).isFile())
    return MEASURED.test(path) && !SKIPPED.test(path) ? [path] : []
  return readdirSync(path).sort().flatMap(name => walk(join(path, name)))
}

/**
 * 一个包发布出去的 JS 和 CSS 体积。
 * @param {string} packageDir 包目录
 * @returns {{ js: { raw: number, gzip: number }, css: { raw: number, gzip: number }, files: number }} 体积（字节）
 */
export function measurePackage(packageDir) {
  const manifest = JSON.parse(readFileSync(join(packageDir, 'package.json'), 'utf8'))
  const files = [...new Set((manifest.files ?? []).flatMap(entry => walk(join(packageDir, entry))))]
  const size = { js: { raw: 0, gzip: 0 }, css: { raw: 0, gzip: 0 }, files: files.length }
  for (const file of files) {
    const content = readFileSync(file)
    const bucket = file.endsWith('.css') ? size.css : size.js
    bucket.raw += content.length
    bucket.gzip += gzipSync(content, { level: 9 }).length
  }
  return size
}

/** 所有发布包的体积，键是包名。 */
export function measureAll(root = ROOT) {
  const result = {}
  for (const dir of listPublicPackages(root)) {
    const packageDir = join(root, 'packages', dir)
    const { name } = JSON.parse(readFileSync(join(packageDir, 'package.json'), 'utf8'))
    result[name] = measurePackage(packageDir)
  }
  return result
}

/** 字节数写成 KB，保留一位小数。 */
export function formatKb(bytes) {
  return `${(bytes / 1024).toFixed(1)} KB`
}

/** 变化量：`+1.2 KB (+3.4%)`；没有基线时写「新增」，没变时写「—」。 */
export function formatDelta(current, base) {
  if (base === undefined)
    return '新增'
  const diff = current - base
  if (diff === 0)
    return '—'
  const sign = diff > 0 ? '+' : '−'
  const percent = base === 0 ? '' : ` (${sign}${(Math.abs(diff) / base * 100).toFixed(1)}%)`
  return `${sign}${formatKb(Math.abs(diff))}${percent}`
}

/**
 * 当前体积和基线的对比表（Markdown）。
 * @param {Record<string, ReturnType<typeof measurePackage>>} current 当前体积
 * @param {Record<string, ReturnType<typeof measurePackage>> | null} base 基线；没有时只列当前值
 * @returns {string} Markdown
 */
export function renderReport(current, base) {
  const lines = [
    '## 包体积（gzip）',
    '',
    base === null
      ? '没有找到 main 上的基线，只列出这次的体积。'
      : '和 main 上最近一次构建对比。逐个文件 gzip 后求和，只作前后对比用。',
    '',
    '| 包 | JS | 变化 | CSS | 变化 |',
    '| --- | ---: | ---: | ---: | ---: |',
  ]
  for (const name of Object.keys(current).sort()) {
    const now = current[name]
    const before = base?.[name]
    lines.push(`| \`${name}\` | ${formatKb(now.js.gzip)} | ${base === null ? '' : formatDelta(now.js.gzip, before?.js.gzip)} | ${formatKb(now.css.gzip)} | ${base === null ? '' : formatDelta(now.css.gzip, before?.css.gzip)} |`)
  }
  for (const name of Object.keys(base ?? {}).sort()) {
    if (!(name in current))
      lines.push(`| \`${name}\` | — | 已移除 | — | 已移除 |`)
  }
  return `${lines.join('\n')}\n`
}

function argument(flag) {
  const index = process.argv.indexOf(flag)
  return index === -1 ? undefined : process.argv[index + 1]
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const current = measureAll()
  const out = argument('--out')
  if (out)
    writeFileSync(out, `${JSON.stringify(current, null, 2)}\n`)
  const basePath = argument('--base')
  const base = basePath && existsSync(basePath) ? JSON.parse(readFileSync(basePath, 'utf8')) : null
  const report = renderReport(current, base)
  process.stdout.write(report)
  if (process.env.GITHUB_STEP_SUMMARY)
    appendFileSync(process.env.GITHUB_STEP_SUMMARY, report)
}
