// @vitest-environment node
/**
 * @file listLayoutLoad.test.ts
 * @input List、CheckboxList 和 useAnimatedLayout 的源码静态导入图
 * @output 没给 `animatedLayout` 句柄的 List 不加载布局动效模块（motion/layout）；建句柄的 useAnimatedLayout 加载它
 */
import { existsSync, readFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import ts from 'typescript'
import { describe, expect, it } from 'vitest'

const src = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const LAYOUT_MODULE = resolve(src, 'motion/layout/index.ts')

/** 一条相对导入解析到的源码文件；样式和不存在的文件返回 null。 */
function resolveImport(from: string, specifier: string): string | null {
  const base = resolve(dirname(from), specifier)
  const candidates = [base, base.replace(/\.js$/, '.ts'), `${base}.ts`, `${base}.vue`, resolve(base, 'index.ts')]
  return candidates.find(file => /\.(?:ts|vue)$/.test(file) && existsSync(file)) ?? null
}

/** `.vue` 文件只看 `<script>` 里的代码。 */
function scriptOf(file: string): string {
  const source = readFileSync(file, 'utf8')
  if (!file.endsWith('.vue'))
    return source
  const open = source.indexOf('<script')
  const body = source.indexOf('>', open) + 1
  return open < 0 ? '' : source.slice(body, source.indexOf('</script>', body))
}

/** 文件里会在运行时加载的相对导入（`import type` 不算，动态 `import()` 也算）。 */
function runtimeImports(file: string): string[] {
  const code = scriptOf(file)
  const sourceFile = ts.createSourceFile(file, code, ts.ScriptTarget.Latest, true)
  const found: string[] = []
  const visit = (node: ts.Node): void => {
    if (ts.isImportDeclaration(node) && node.importClause?.isTypeOnly !== true && ts.isStringLiteral(node.moduleSpecifier))
      found.push(node.moduleSpecifier.text)
    else if (ts.isExportDeclaration(node) && !node.isTypeOnly && node.moduleSpecifier != null && ts.isStringLiteral(node.moduleSpecifier))
      found.push(node.moduleSpecifier.text)
    else if (ts.isCallExpression(node) && node.expression.kind === ts.SyntaxKind.ImportKeyword && node.arguments[0] != null && ts.isStringLiteral(node.arguments[0]))
      found.push(node.arguments[0].text)
    ts.forEachChild(node, visit)
  }
  visit(sourceFile)
  return found.filter(specifier => specifier.startsWith('.'))
}

function reaches(entry: string, target: string): boolean {
  const seen = new Set<string>()
  const queue = [entry]
  while (queue.length > 0) {
    const file = queue.pop()!
    if (file === target)
      return true
    if (seen.has(file))
      continue
    seen.add(file)
    for (const specifier of runtimeImports(file)) {
      const next = resolveImport(file, specifier)
      if (next != null && !next.endsWith('.test.ts'))
        queue.push(next)
    }
  }
  return false
}

describe('没给句柄的 List 不加载行的布局动效', () => {
  it.each(['List/List.vue', 'List/ListItem.vue', 'CheckboxList/CheckboxList.vue'])('%s 的静态导入图里没有 motion/layout', (entry) => {
    expect(reaches(resolve(src, entry), LAYOUT_MODULE)).toBe(false)
  })

  it('建句柄的 useAnimatedLayout 加载它，句柄带着 List 要用的函数', () => {
    expect(reaches(resolve(src, 'composables/useAnimatedLayout.ts'), LAYOUT_MODULE)).toBe(true)
  })
})
