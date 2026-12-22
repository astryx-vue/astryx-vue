/**
 * @file input.ts
 * @output readInput、inferLanguage、widestLine、TAB_SIZE、useCodeDiffMessages
 * @position CodeDiff 内部辅助函数
 */

import type { ComputedRef } from 'vue'
import type { CodeLanguage } from '../Code/grammar.js'
import type { CodeDiffMessages } from '../locale/messages/code-diff.js'
import type { AstryxLocale } from '../locale/types.js'
import type { DiffFile, DiffFileStatus } from './diffTypes.js'
import { computed, inject, toValue } from 'vue'
import { builtInLanguageForExtension, listedLanguageForFile } from '../Code/grammar.js'
import { astryxMessagesKey, useAstryxLocale } from '../locale/context.js'
import { codeDiffMessages } from '../locale/messages/code-diff.js'
import { diffTexts } from './diffTexts.js'
import { readUnifiedDiff } from './readUnifiedDiff.js'

export const TAB_SIZE = 2

const warnedMessages = new Set<string>()

function warnOnce(id: string, message: string): void {
  if (warnedMessages.has(id) || typeof console === 'undefined')
    return
  warnedMessages.add(id)
  console.warn(`[CodeDiff] ${message}`)
}

export interface InputOptions {
  before: string | null | undefined
  after: string | null | undefined
  patch: string | undefined
  path: string | undefined
  oldPath: string | undefined
  contextLines: number | undefined
}

/** 读取 `source` 输入：传入 `patch` 时按原样解析，否则对比 `before` 与 `after`。 */
export function readInput({
  before,
  after,
  patch,
  path,
  oldPath,
  contextLines,
}: InputOptions): DiffFile {
  if (patch == null) {
    return diffTexts({
      before: before ?? null,
      after: after ?? null,
      path,
      oldPath,
      contextLines,
    })
  }
  const entries = readUnifiedDiff(patch)
  if (entries.length > 1) {
    warnOnce(
      'code-diff:multi-file-patch',
      '`patch` holds more than one file, so only the first is shown. Split the text with `splitUnifiedDiff` and render one CodeDiff per file.',
    )
  }
  const read: DiffFile = entries[0]?.file ?? {
    oldPath: null,
    newPath: null,
    status: 'modified',
    isBinary: false,
    hunks: [],
  }
  if (
    (path == null || path === read.newPath)
    && (oldPath == null || oldPath === read.oldPath)
  ) {
    return read
  }
  const newPath = read.status === 'deleted' ? null : (path ?? read.newPath)
  const headerOldPath = read.status === 'renamed' ? read.oldPath : (path ?? read.oldPath)
  const previousPath = read.status === 'added' ? null : (oldPath ?? headerOldPath)
  let status: DiffFileStatus = read.status
  if (status === 'modified' || status === 'renamed') {
    status = previousPath != null && newPath != null && previousPath !== newPath
      ? 'renamed'
      : 'modified'
  }
  return { ...read, oldPath: previousPath, newPath, status }
}

/** 按文件名/扩展名推断语言：先查 `codeLanguages`（后者优先），再查内置表，否则为 `plaintext`。 */
export function inferLanguage(
  path: string | null,
  codeLanguages: ReadonlyArray<CodeLanguage> | undefined,
): string | CodeLanguage {
  if (path == null) {
    return 'plaintext'
  }
  const fileName = path.slice(path.lastIndexOf('/') + 1)
  const dot = fileName.lastIndexOf('.')
  const extension = dot > 0 ? fileName.slice(dot + 1).toLowerCase() : null
  return (
    listedLanguageForFile(codeLanguages, fileName, extension)
    ?? (extension == null ? undefined : builtInLanguageForExtension(extension))
    ?? 'plaintext'
  )
}

/** 估算视觉宽度最大的行（tab 按 TAB_SIZE 计，宽字符按 2 计），用于分栏视图同步滚动宽度。 */
export function widestLine(lines: Iterable<string>): string {
  let widest = ''
  let widestWidth = -1
  for (const line of lines) {
    let width = 0
    for (const char of line) {
      const code = char.codePointAt(0) ?? 0
      width += char === '\t' ? TAB_SIZE : code >= 0x1100 ? 2 : 1
    }
    if (width > widestWidth) {
      widest = line
      widestWidth = width
    }
  }
  return widest
}

/**
 * 读取 `codeDiff` 文案：优先读 `provideAstryxLocale` 注入的语言包，
 * 缺省时回退到 `codeDiffMessages`（兼容尚未运行 `pnpm sync` 更新 `AstryxMessages` 的情况）。
 */
export function useCodeDiffMessages(): ComputedRef<CodeDiffMessages> {
  const locale = useAstryxLocale()
  const provided = inject(astryxMessagesKey, undefined)
  return computed(() => {
    const tree = provided == null ? undefined : (toValue(provided) as { codeDiff?: CodeDiffMessages })
    const language: AstryxLocale = locale.value === 'zh-CN' ? 'zh-CN' : 'en'
    return tree?.codeDiff ?? codeDiffMessages[language]
  })
}
