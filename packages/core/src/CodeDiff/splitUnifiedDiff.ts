/**
 * @file splitUnifiedDiff.ts
 * @output splitUnifiedDiff(text) → UnifiedDiffFile[] 及 UnifiedDiffFile 类型
 * @position CodeDiff 对外工具函数，与组件同目录但独立模块便于按需摇树
 */

import type { DiffFile } from './diffTypes.js'
import { readUnifiedDiff } from './readUnifiedDiff.js'

/**
 * 多文件 unified diff 中的单个文件条目，可直接作为 `CodeDiff` 的 `source` 传入：
 * `<CodeDiff :source="file" />`。
 */
export interface UnifiedDiffFile {
  /** 该文件自身的 unified diff 文本（含头部）。 */
  patch: string
  /** 变更后路径；删除文件时省略。 */
  path?: string
  /** 变更前路径；新增文件时省略。 */
  oldPath?: string
  /** 变更类型：无行 hunk 的二进制变更标为 `binary`，否则为增删改或重命名。 */
  change: 'modified' | 'added' | 'deleted' | 'renamed' | 'binary'
  /** hunk 中的新增行数。 */
  added: number
  /** hunk 中的删除行数。 */
  removed: number
}

function countLines(file: DiffFile, kind: 'added' | 'removed'): number {
  let count = 0
  for (const hunk of file.hunks) {
    for (const line of hunk.lines) {
      if (line.kind === kind) {
        count++
      }
    }
  }
  return count
}

/**
 * 将多文件 unified diff（如 `git diff` 或 `diff -ru` 输出）按文件顺序拆分。
 * 会解码 git 引号路径；`diff -ru` 命令行归入其引导的文件，不属于任何文件的行（如 `Only in`）会被忽略。
 * 不含任何 diff 的文本返回空数组。
 */
export function splitUnifiedDiff(text: string): UnifiedDiffFile[] {
  const lines = text.split('\n')
  return readUnifiedDiff(text).map(({ file, lineStart, lineEnd }) => ({
    patch: `${lines.slice(lineStart, lineEnd).join('\n')}\n`,
    ...(file.newPath != null && { path: file.newPath }),
    ...(file.oldPath != null && { oldPath: file.oldPath }),
    change: file.isBinary ? 'binary' : file.status,
    added: countLines(file, 'added'),
    removed: countLines(file, 'removed'),
  }))
}
