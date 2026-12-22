/**
 * @file diffTexts.ts
 * @output diffTexts 与 DiffTextsOptions：根据两份文本生成内部 DiffFile 模型
 * @position CodeDiff 内部模块，复用 editScript.ts 的编辑脚本算法
 */

import type { DiffFile, DiffFileStatus, DiffHunk, DiffLine } from './diffTypes.js'
import { editScript } from './editScript.js'

export interface DiffTextsOptions {
  /** 变更前文本；新增文件传 `null`。 */
  before: string | null
  /** 变更后文本；删除文件传 `null`。 */
  after: string | null
  /** 文件路径。 */
  path?: string
  /** 变更前路径；与 `path` 不同时视为重命名。 */
  oldPath?: string
  /** 变更周围保留的上下文行数；`NaN` 回退到默认值 3。 */
  contextLines?: number
}

function splitLines(value: string): string[] {
  if (value === '') {
    return []
  }
  const lines = value.split('\n').map(line => line.replace(/\r$/, ''))
  if (lines[lines.length - 1] === '') {
    lines.pop()
  }
  return lines
}

function formatRange(start: number, count: number): string {
  return count === 1 ? `${start}` : `${start},${count}`
}

export function diffTexts({
  before,
  after,
  path,
  oldPath: oldPathOption,
  contextLines = 3,
}: DiffTextsOptions): DiffFile {
  const isAdded = before == null
  const isDeleted = after == null && before != null
  const newPath = isDeleted ? null : (path ?? null)
  const oldPath = isAdded ? null : (oldPathOption ?? path ?? null)
  const context = Number.isNaN(contextLines)
    ? 3
    : Math.max(0, Math.floor(contextLines))

  let status: DiffFileStatus = 'modified'
  if (isAdded) {
    status = 'added'
  }
  else if (isDeleted) {
    status = 'deleted'
  }
  else if (oldPath != null && newPath != null && oldPath !== newPath) {
    status = 'renamed'
  }

  const a = splitLines(before ?? '')
  const b = splitLines(after ?? '')
  const { ops, isReplacedBlock } = editScript(a, b)

  const changed: number[] = []
  ops.forEach((op, i) => {
    if (op.kind !== 'context') {
      changed.push(i)
    }
  })

  const hunks: DiffHunk[] = []
  let g = 0
  while (g < changed.length) {
    let last = changed[g]
    let h = g + 1
    while (h < changed.length && changed[h] - last - 1 <= context * 2) {
      last = changed[h]
      h++
    }
    const start = Math.max(0, changed[g] - context)
    const end = Math.min(ops.length - 1, last + context)

    const lines: DiffLine[] = []
    let oldCount = 0
    let newCount = 0
    for (let i = start; i <= end; i++) {
      const op = ops[i]
      if (op.kind === 'context') {
        lines.push({
          kind: 'context',
          content: a[op.a],
          oldLineNumber: op.a + 1,
          newLineNumber: op.b + 1,
        })
        oldCount++
        newCount++
      }
      else if (op.kind === 'removed') {
        lines.push({
          kind: 'removed',
          content: a[op.a],
          oldLineNumber: op.a + 1,
          newLineNumber: null,
        })
        oldCount++
      }
      else {
        lines.push({
          kind: 'added',
          content: b[op.b],
          oldLineNumber: null,
          newLineNumber: op.b + 1,
        })
        newCount++
      }
    }

    let oldBefore = 0
    let newBefore = 0
    for (let i = 0; i < start; i++) {
      const op = ops[i]
      if (op.kind !== 'added') {
        oldBefore++
      }
      if (op.kind !== 'removed') {
        newBefore++
      }
    }
    const oldStart = oldCount === 0 ? oldBefore : oldBefore + 1
    const newStart = newCount === 0 ? newBefore : newBefore + 1

    hunks.push({
      header: `@@ -${formatRange(oldStart, oldCount)} +${formatRange(newStart, newCount)} @@`,
      oldStart,
      oldLines: oldCount,
      newStart,
      newLines: newCount,
      lines,
      ...(isReplacedBlock ? { isReplacedBlock: true } : {}),
    })
    g = h
  }

  return {
    oldPath,
    newPath,
    status,
    isBinary: false,
    hunks,
  }
}
