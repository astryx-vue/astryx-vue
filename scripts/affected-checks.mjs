import process from 'node:process'

/**
 * 按改动范围决定 PR 要跑哪些测试。
 *
 * 输出几行 shell 可用的赋值，三种模式：
 * - `mode=all`：改到配置、脚本、锁文件这类谁都可能受影响的东西，跑全量。
 * - `mode=related files='a.vue b.ts'`：只改了源码，交给 `vitest related`
 *   顺着 import 关系找出真正引用这些文件的测试（和 `vitest --changed` 同一套依赖图，
 *   但文件清单由这里给出，测试 job 不用拉完整 git 历史）。
 * - `mode=narrow paths='packages/core/src'`：改了 CSS、Markdown、JSON 这类测试用 fs 读、
 *   不在 import 图里的文件，或者删了文件，依赖图会漏，退回整个包目录。
 *
 * 三种模式在 CI 里都按分片并行跑，外加 tests/ 里的固定守卫。
 * related 和 narrow 还会带上「读盘测试」（见 readsFromDisk）：它们用 fs 扫源码、样式或别的包，
 * 依赖图看不到这层关系，改一个组件时 vitest related 选不中它们。
 */

const SHARED_PREFIXES = [
  '.github/',
  'scripts/',
  'tests/',
  'vitest.config',
  'tsconfig',
  'pnpm-lock.yaml',
  'pnpm-workspace.yaml',
  'package.json',
  'eslint.config',
]

/** 每个工作区自己的测试目录。改到哪里就只跑哪里。 */
const PACKAGE_ROOTS = {
  'packages/core/': 'packages/core/src',
  'packages/richtext/': 'packages/richtext/src',
  'packages/charts/': 'packages/charts/src',
  'packages/lab/': 'packages/lab/src',
  'packages/cli/': 'packages/cli/src',
  'packages/themes/': 'packages/themes',
  'apps/docs/': 'apps/docs',
}

/** Vitest 能顺着 import 找到的文件。类型声明不进依赖图。 */
const TRACEABLE = /\.(?:[cm]?[jt]s|tsx|vue)$/

/** 主题测试读的是 CSS 文本，包的 package.json 决定导出：这些位置的改动都按目录跑。 */
function isTraceable(file) {
  return TRACEABLE.test(file)
    && !/\.d\.[cm]?ts$/.test(file)
    && !file.startsWith('packages/themes/')
    && !/^(?:packages\/[^/]+|apps\/docs)\/package\.json$/.test(file)
}

/**
 * @param {string[]} files 改动的文件（相对仓库根目录）
 * @param {{ deleted?: string[] }} [options] 其中被删掉的文件
 * @returns {{ mode: 'all' } | { mode: 'related', files: string[] } | { mode: 'narrow', paths: string[] }} 测试范围
 */
export function scopeForFiles(files, { deleted = [] } = {}) {
  if (files.length === 0)
    return { mode: 'narrow', paths: [] }
  const shared = files.some(file => SHARED_PREFIXES.some(prefix => file.startsWith(prefix)) || prefixMatchesRoot(file))
  if (shared)
    return { mode: 'all' }

  const removed = new Set(deleted)
  const paths = new Set()
  const related = []
  let traceable = true
  for (const file of files) {
    const root = Object.entries(PACKAGE_ROOTS).find(([prefix]) => file.startsWith(prefix))?.[1]
    if (root === undefined)
      continue
    paths.add(root)
    // 删掉的文件没有依赖图可查，引用它的测试会被漏掉。
    if (isTraceable(file) && !removed.has(file))
      related.push(file)
    else
      traceable = false
  }
  if (traceable && related.length > 0)
    return { mode: 'related', files: related.sort() }
  // 只动了文档正文时没有可跑的源码测试，仍然跑一遍固定守卫。
  return { mode: 'narrow', paths: [...paths].sort() }
}

function prefixMatchesRoot(file) {
  return !Object.keys(PACKAGE_ROOTS).some(prefix => file.startsWith(prefix)) && !file.includes('/')
}

/** 测试文件用 fs 或 import.meta.glob 读别的文件时，依赖图看不到它读了什么。 */
const DISK_READ = /\bfrom\s+['"](?:node:)?fs(?:\/promises)?['"]|\brequire\(\s*['"](?:node:)?fs(?:\/promises)?['"]|import\.meta\.glob/

/**
 * 测试源码是否会从磁盘读文件（扫源码、读 CSS、读 package.json 之类）。
 * 这类测试检查的往往是一整批文件，改其中任何一个都该重跑，所以 PR 上一律带上。
 * @param {string} source 测试文件内容
 * @returns {boolean} 是否读盘
 */
export function readsFromDisk(source) {
  return DISK_READ.test(source)
}

/** 给 shell eval 用的单引号字符串。 */
function quote(values) {
  return `'${values.join(' ').replaceAll('\'', '\'\\\'\'')}'`
}

if (process.argv[1] && import.meta.url.endsWith(process.argv[1].split('/').pop())) {
  const base = process.argv[2]
  if (!base) {
    console.error('用法：node scripts/affected-checks.mjs <base-ref>')
    process.exit(2)
  }
  const { execFileSync } = await import('node:child_process')
  const { readFileSync } = await import('node:fs')
  const git = (...args) => execFileSync('git', args, { encoding: 'utf8' })
    .split('\n')
    .map(line => line.trim())
    .filter(Boolean)
  // --no-renames：改名要拆成「删旧 + 加新」，旧路径才会算作删除；
  // 否则还引用旧路径的测试既不在新文件的依赖图里，也不会触发按目录跑。
  const diff = (...args) => git('diff', '--name-only', '--no-renames', ...args, `${base}...HEAD`)
  const files = diff()
  const scope = scopeForFiles(files, { deleted: diff('--diff-filter=D') })
  // tests/ 下的守卫由 CI 整体带上，这里只找各包里的读盘测试。只改仓库文档时不需要。
  const scoped = (scope.files?.length ?? 0) + (scope.paths?.length ?? 0) > 0
  const scanners = scope.mode === 'all' || !scoped
    ? []
    : git('ls-files', '--', 'packages/**/*.test.ts', 'apps/**/*.test.ts')
        .filter(file => readsFromDisk(readFileSync(file, 'utf8')))
  console.log(`mode=${scope.mode}`)
  // 每种模式都输出 paths、files 和 scanners，调用方才能用同一套 shell 变量。
  // 加引号：多个路径时 eval 会把第二个词当成命令去跑。
  console.log(`paths=${quote(scope.paths ?? [])}`)
  console.log(`files=${quote(scope.files ?? [])}`)
  console.log(`scanners=${quote(scanners)}`)
  console.log(`changed=${files.length}`)
}
