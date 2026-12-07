// 为一个组件准备上游同步的取数材料：CHANGELOG 候选条目、doc.mjs 的 props/theming 对比、
// 上游新增与删除的测试标题、Vue 版现有测试标题索引。只取数，不做判断。
//
// 用法：node .agents/skills/upstream-sync/scripts/component-brief.mjs <组件> <起点标签> <终点标签>
//         [--upstream <上游克隆路径>] [--vue-dir <Vue 组件目录名>]
//
// git 直接以子进程执行、不经过 shell，输出不会被命令改写钩子截断。

import { execFileSync } from 'node:child_process'
import { mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, relative, resolve } from 'node:path'
import process from 'node:process'
import { fileURLToPath, pathToFileURL } from 'node:url'

const REPO_ROOT = resolve(fileURLToPath(import.meta.url), '../../../../..')

const TEST_FILE = /(?:\.(?:test|spec)\.[cm]?[jt]sx?$|\/__tests__\/)/
// `it('…')`、`it.only('…')`，以及同一行写完参数表的 `it.each(cases)('…')`。
const TEST_CALL = /^\s*(?:it|test)(?:\.\w+)*(?:\([^()]*\))?\(\s*(['"`])((?:\\.|(?!\1).)*)\1/
const DESCRIBE_CALL = /^\s*describe(?:\.\w+)*(?:\([^()]*\))?\(\s*(['"`])((?:\\.|(?!\1).)*)\1/

// ---------- 纯函数（有单元测试） ----------

/** `v0.7.17` → `[0, 7, 17]`；比较只看数字部分。 */
export function parseVersion(tag) {
  return tag.replace(/^v/, '').split('-')[0].split('.').map(Number)
}

export function compareVersions(a, b) {
  for (let i = 0; i < 3; i++) {
    const d = (a[i] ?? 0) - (b[i] ?? 0)
    if (d !== 0)
      return d
  }
  return 0
}

/**
 * 拆出 CHANGELOG 里 (from, to] 区间内的条目。
 * 序号是条目在所属版本段落里的顺序，从 1 起、各分类连着数，和规约的编号一致。
 */
export function parseChangelog(text, fromTag, toTag) {
  const from = parseVersion(fromTag)
  const to = parseVersion(toTag)
  const entries = []
  let version = null
  let inRange = false
  let section = ''
  let ordinal = 0
  let current = null
  for (const line of text.split('\n')) {
    const versionHeading = /^#{1,3} (\d+\.\d+\.\d+\S*)\s*$/.exec(line)
    if (versionHeading) {
      current = null
      version = versionHeading[1]
      const v = parseVersion(version)
      inRange = compareVersions(v, from) > 0 && compareVersions(v, to) <= 0
      section = ''
      ordinal = 0
      continue
    }
    if (!inRange)
      continue
    const sectionHeading = /^#{4,} (.+?)\s*$/.exec(line)
    if (sectionHeading) {
      current = null
      section = sectionHeading[1]
      continue
    }
    if (line.startsWith('- ')) {
      ordinal += 1
      current = { version, section, ordinal, text: line.slice(2) }
      entries.push(current)
    }
    else if (current && /^\s+\S/.test(line)) {
      current.text += `\n${line}`
    }
    else if (line.trim() === '') {
      continue
    }
    else {
      current = null
    }
  }
  return entries
}

/** 条目里以整词出现的名字；名字按出现位置排序，第一个最可能是主语。 */
export function namesInEntry(text, names) {
  const hits = []
  for (const name of names) {
    const match = new RegExp(`(?<![\\w-])${name.replace(/[$()*+.?[\\\]^{|}]/g, '\\$&')}(?![\\w-])`).exec(text)
    if (match)
      hits.push({ name, index: match.index })
  }
  return hits.sort((a, b) => a.index - b.index).map(hit => hit.name)
}

function propKey(prop) {
  const parts = [`\`${prop.type ?? '?'}\``]
  if (prop.default !== undefined)
    parts.push(`默认 \`${prop.default}\``)
  if (prop.required)
    parts.push('必填')
  return parts.join('，')
}

function targetKey(target) {
  const list = items => (items?.length ? items.join('、') : '无')
  return `states ${list(target.states)}；visualProps ${list(target.visualProps)}`
}

function diffByName(before, after, keyOf) {
  const lines = []
  const old = new Map(before.map(item => [item.name, item]))
  const now = new Map(after.map(item => [item.name, item]))
  for (const [name, item] of now) {
    if (!old.has(name))
      lines.push({ change: '新增', name, now: keyOf(item) })
    else if (keyOf(old.get(name)) !== keyOf(item))
      lines.push({ change: '改动', name, was: keyOf(old.get(name)), now: keyOf(item) })
  }
  for (const [name, item] of old) {
    if (!now.has(name))
      lines.push({ change: '删除', name, was: keyOf(item) })
  }
  return lines
}

/** 对比两版组件说明（doc.mjs 的 `docs` 导出）的 props 与 theming 结构。 */
export function diffDocs(before, after) {
  const theming = doc => doc?.theming ?? {}
  const targets = doc => (theming(doc).targets ?? []).map(t => ({ ...t, name: t.className }))
  const vars = doc => (theming(doc).vars ?? []).map(v => ({ ...v, name: v.name }))
  return {
    props: diffByName(before?.props ?? [], after?.props ?? [], propKey),
    targets: diffByName(targets(before), targets(after), targetKey),
    vars: diffByName(vars(before), vars(after), v => String(v.default ?? '')),
  }
}

/** 从 `git diff` 文本里取出各测试文件真正新增、删除的测试标题（改了别处、标题没变的不算）。 */
export function testTitlesFromDiff(diffText) {
  const files = []
  let oldPath = null
  let file = null
  for (const line of diffText.split('\n')) {
    if (line.startsWith('diff --git ')) {
      file = null
      continue
    }
    if (line.startsWith('--- ')) {
      oldPath = line.slice(4).replace(/^a\//, '')
      continue
    }
    if (line.startsWith('+++ ')) {
      const newPath = line.slice(4).replace(/^b\//, '')
      const path = newPath === '/dev/null' ? oldPath : newPath
      file = TEST_FILE.test(path) ? { path, added: [], removed: [] } : null
      if (file)
        files.push(file)
      continue
    }
    if (!file || !/^[+-]/.test(line))
      continue
    const title = TEST_CALL.exec(line.slice(1))?.[2]
    if (title)
      (line[0] === '+' ? file.added : file.removed).push(title)
  }
  const result = []
  for (const { path, added, removed } of files) {
    const kept = new Set(added.filter(t => removed.includes(t)))
    const entry = { path, added: added.filter(t => !kept.has(t)), removed: removed.filter(t => !kept.has(t)) }
    if (entry.added.length || entry.removed.length)
      result.push(entry)
  }
  return result
}

/** 测试文件里每个测试标题的行号和最近的外层 describe。 */
export function indexTestFile(text) {
  const stack = []
  const tests = []
  text.split('\n').forEach((line, i) => {
    const indent = line.search(/\S/)
    while (stack.length && indent <= stack.at(-1).indent && line.trim() !== '')
      stack.pop()
    const described = DESCRIBE_CALL.exec(line)
    if (described) {
      stack.push({ indent, title: described[2] })
      return
    }
    const title = TEST_CALL.exec(line)?.[2]
    if (title)
      tests.push({ line: i + 1, describe: stack.map(s => s.title).join(' › '), title })
  })
  return tests
}

// ---------- 读取上游与本仓库 ----------

function git(upstream, ...args) {
  return execFileSync('git', ['-C', upstream, ...args], { encoding: 'utf8', maxBuffer: 256 * 1024 * 1024 })
}

function tryGit(upstream, ...args) {
  try {
    return execFileSync('git', ['-C', upstream, ...args], { encoding: 'utf8', maxBuffer: 256 * 1024 * 1024, stdio: ['ignore', 'pipe', 'ignore'] })
  }
  catch {
    return null
  }
}

/** 上游各包里名为 `component` 的组件目录（如 `packages/core/src/Table`）。 */
function upstreamDirs(upstream, tag, component) {
  const packages = git(upstream, 'ls-tree', '--name-only', tag, 'packages/').split('\n').filter(Boolean)
  return packages
    .map(pkg => `${pkg}/src/${component}`)
    .filter(dir => tryGit(upstream, 'cat-file', '-e', `${tag}:${dir}`) !== null)
}

async function loadDocs(upstream, tag, paths, scratch) {
  const docs = new Map()
  for (const path of paths) {
    const source = tryGit(upstream, 'show', `${tag}:${path}`)
    if (source === null)
      continue
    const file = join(scratch, `${tag}-${path.replaceAll('/', '_')}`)
    writeFileSync(file, source)
    try {
      const mod = await import(pathToFileURL(file).href)
      docs.set(path, mod.docs ?? null)
    }
    catch (error) {
      docs.set(path, { loadError: String(error.message ?? error) })
    }
  }
  return docs
}

function listFiles(dir) {
  return readdirSync(dir, { recursive: true, withFileTypes: true })
    .filter(entry => entry.isFile())
    .map(entry => join(entry.parentPath ?? entry.path, entry.name))
}

function vueDir(name) {
  for (const pkg of readdirSync(join(REPO_ROOT, 'packages'))) {
    const dir = join(REPO_ROOT, 'packages', pkg, 'src', name)
    try {
      readdirSync(dir)
      return dir
    }
    catch {}
  }
  return null
}

// ---------- 输出 ----------

function formatDocDiff(path, before, after) {
  if (before?.loadError || after?.loadError)
    return [`#### ${path}`, '', `读取失败，改看原始 diff：${before?.loadError ?? after?.loadError}`, '']
  const { props, targets, vars } = diffDocs(before, after)
  const rows = [
    ...props.map(r => ['prop', r]),
    ...targets.map(r => ['theme target', r]),
    ...vars.map(r => ['theme var', r]),
  ]
  if (!rows.length)
    return []
  const name = after?.name ?? before?.name ?? path
  const out = [`#### ${name}（${path}）`, '']
  for (const [kind, r] of rows) {
    const detail = r.change === '改动' ? `${r.was} → ${r.now}` : (r.now ?? r.was)
    out.push(`- ${r.change} ${kind} \`${r.name}\`：${detail}`)
  }
  return [...out, '']
}

async function main(argv) {
  const args = [...argv]
  const option = (flag) => {
    const i = args.indexOf(flag)
    return i === -1 ? null : args.splice(i, 2)[1]
  }
  const upstream = resolve(option('--upstream') ?? join(REPO_ROOT, '../astryx-upstream'))
  const vueName = option('--vue-dir')
  const [component, fromTag, toTag] = args
  if (!component || !fromTag || !toTag) {
    console.error('用法：component-brief.mjs <组件> <起点标签> <终点标签> [--upstream <路径>] [--vue-dir <目录名>]')
    process.exit(1)
  }

  const dirs = [...new Set([...upstreamDirs(upstream, fromTag, component), ...upstreamDirs(upstream, toTag, component)])]
  if (!dirs.length) {
    console.error(`上游 ${fromTag} 和 ${toTag} 里都找不到组件目录 packages/*/src/${component}`)
    process.exit(1)
  }

  const out = [`# ${component} · 上游 ${fromTag} → ${toTag} 取数材料`, '', `上游目录：${dirs.map(d => `\`${d}\``).join('、')}`, '']

  // doc.mjs 对比，顺带收集组件名、子组件名和组合式函数名，用来挑 CHANGELOG 条目。
  const docPaths = [...new Set([fromTag, toTag].flatMap(tag =>
    dirs.flatMap(dir => (tryGit(upstream, 'ls-tree', '-r', '--name-only', tag, dir) ?? '').split('\n'))
      .filter(path => path.endsWith('.doc.mjs')),
  ))].sort()
  const scratch = mkdtempSync(join(tmpdir(), 'component-brief-'))
  const names = new Set([component])
  const docSection = []
  try {
    const before = await loadDocs(upstream, fromTag, docPaths, scratch)
    const after = await loadDocs(upstream, toTag, docPaths, scratch)
    for (const path of docPaths) {
      for (const doc of [before.get(path), after.get(path)]) {
        if (doc?.name)
          names.add(doc.name)
      }
      docSection.push(...formatDocDiff(path, before.get(path), after.get(path)))
    }
  }
  finally {
    rmSync(scratch, { recursive: true, force: true })
  }

  // CHANGELOG 候选条目
  out.push('## CHANGELOG 候选条目', '', `按名字匹配：${[...names].map(n => `\`${n}\``).join('、')}。只是候选，主语是别的组件的由你剔除或移走。`, '')
  // 组件所在包的条目给全文；别的包（多是 CLI 文档、模板）只给一行摘要。
  const ownPackages = new Set(dirs.map(dir => dir.split('/')[1]))
  const others = []
  let candidates = 0
  for (const pkg of git(upstream, 'ls-tree', '--name-only', toTag, 'packages/').split('\n').filter(Boolean)) {
    const changelog = tryGit(upstream, 'show', `${toTag}:${pkg}/CHANGELOG.md`)
    if (!changelog)
      continue
    const short = pkg.replace(/^packages\//, '')
    for (const entry of parseChangelog(changelog, fromTag, toTag)) {
      if (/^contributors$/i.test(entry.section))
        continue
      const hits = namesInEntry(entry.text, [...names])
      if (!hits.length)
        continue
      const id = `\`${component}.cl:${short}@${entry.version}#${entry.ordinal}\``
      if (!ownPackages.has(short)) {
        const firstLine = entry.text.split('\n')[0]
        others.push(`- ${id} ${firstLine.length > 120 ? `${firstLine.slice(0, 120)}…` : firstLine}`)
        continue
      }
      candidates += 1
      out.push(`- ${id} [${entry.section}] 提到 ${hits.join('、')}`, `  ${entry.text.replaceAll('\n', '\n  ')}`)
    }
  }
  if (!candidates)
    out.push('（没有提到这些名字的条目）')
  if (others.length)
    out.push('', `### 其他包里提到的（${others.length} 条，只列开头）`, '', ...others)
  out.push('')

  out.push('## doc.mjs 结构对比（props、theming）', '')
  out.push(...(docSection.length ? docSection : ['（没有变化）', '']))

  // 上游源码改动规模与测试标题
  const sourceStat = git(upstream, 'diff', '--stat=200', fromTag, toTag, '--', ...dirs)
    .split('\n')
    .filter(line => line.includes('|') && !TEST_FILE.test(line.split('|')[0].trim()) && !/\.(?:doc\.mjs|md|stories\.[jt]sx?)\s/.test(line))
  out.push('## 上游源码改动（不含测试、文档、示例）', '')
  out.push(...(sourceStat.length ? ['```', ...sourceStat.map(l => l.trim()), '```'] : ['（没有改动）']), '')

  const testDiff = git(upstream, 'diff', '-U0', fromTag, toTag, '--', ...dirs)
  out.push('## 上游新增、删除的测试标题', '')
  const titles = testTitlesFromDiff(testDiff)
  if (!titles.length)
    out.push('（没有）')
  for (const { path, added, removed } of titles) {
    out.push(`### ${path}`)
    out.push(...added.map(t => `+ ${t}`), ...removed.map(t => `- ${t}`), '')
  }
  out.push('')

  // Vue 版测试标题索引
  const dir = vueDir(vueName ?? component)
  out.push(`## Vue 版测试标题（${dir ? relative(REPO_ROOT, dir) : `找不到 ${vueName ?? component} 目录，用 --vue-dir 指定`}）`, '')
  if (dir) {
    for (const file of listFiles(dir).filter(f => /\.test\.ts$/.test(f)).sort()) {
      const tests = indexTestFile(readFileSync(file, 'utf8'))
      if (!tests.length)
        continue
      out.push(`### ${relative(REPO_ROOT, file)}`)
      out.push(...tests.map(t => `- :${t.line} ${t.describe ? `${t.describe} › ` : ''}${t.title}`), '')
    }
  }

  process.stdout.write(`${out.join('\n').trimEnd()}\n`)
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url))
  await main(process.argv.slice(2))
