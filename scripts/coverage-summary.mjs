// 把 Vitest 的 coverage-summary.json 写成 Markdown：总体一行，再按包汇总。
// 用法：node scripts/coverage-summary.mjs coverage/coverage-summary.json
// quality.yml 把输出追加到运行摘要。

import { readFileSync } from 'node:fs'
import process from 'node:process'
import { fileURLToPath } from 'node:url'

const METRICS = ['statements', 'branches', 'functions', 'lines']
const LABELS = { statements: '语句', branches: '分支', functions: '函数', lines: '行' }

/** 文件路径属于哪个包：`.../packages/core/src/x.ts` → `core`。 */
export function packageOf(file) {
  return /(?:^|[\\/])packages[\\/]([^\\/]+)[\\/]/.exec(file)?.[1] ?? null
}

function percent(covered, total) {
  return total === 0 ? '—' : `${(covered / total * 100).toFixed(1)}%`
}

/**
 * @param {Record<string, Record<string, { total: number, covered: number }>>} summary coverage-summary.json 的内容
 * @returns {string} Markdown
 */
export function renderCoverage(summary) {
  const packages = new Map()
  for (const [file, entry] of Object.entries(summary)) {
    if (file === 'total')
      continue
    const name = packageOf(file)
    if (name === null)
      continue
    const sums = packages.get(name) ?? Object.fromEntries(METRICS.map(metric => [metric, { total: 0, covered: 0 }]))
    for (const metric of METRICS) {
      sums[metric].total += entry[metric].total
      sums[metric].covered += entry[metric].covered
    }
    packages.set(name, sums)
  }
  const row = (label, sums) => `| ${label} | ${METRICS.map(metric => percent(sums[metric].covered, sums[metric].total)).join(' | ')} |`
  const lines = [
    '## 测试覆盖率',
    '',
    `| 范围 | ${METRICS.map(metric => LABELS[metric]).join(' | ')} |`,
    `| --- | ${METRICS.map(() => '---:').join(' | ')} |`,
    row('**全部**', summary.total),
    ...[...packages.keys()].sort().map(name => row(`\`${name}\``, packages.get(name))),
  ]
  return `${lines.join('\n')}\n`
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const path = process.argv[2] ?? 'coverage/coverage-summary.json'
  process.stdout.write(renderCoverage(JSON.parse(readFileSync(path, 'utf8'))))
}
