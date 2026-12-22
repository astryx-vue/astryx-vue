/**
 * @file readUnifiedDiff.ts
 * @output readUnifiedDiff(text) → UnifiedDiffEntry[]：解析 unified diff 并记录每个文件对应的原始行范围
 * @position CodeDiff 内部模块，供 readInput 与 splitUnifiedDiff 调用
 */

import type { DiffFile, DiffFileStatus, DiffHunk } from './diffTypes.js'
import { cleanPath, parseBinaryLine, parseGitHeader, unquotePath } from './diffPaths.js'

/** unified diff 中单个文件的模型及其在原始文本中的行范围。 */
export interface UnifiedDiffEntry {
  file: DiffFile
  /** 该文件第一行的索引。 */
  lineStart: number
  /** 该文件最后一行之后的索引（开区间）。 */
  lineEnd: number
}

const MAIL_START = /^From [0-9a-f]{40} /
const HUNK_HEADER = /^@@ -(\d+)(?:,(\d+))? \+(\d+)(?:,(\d+))? @@/

interface MutableFile {
  lineStart: number
  contentEnd: number
  gitHeader: boolean
  ended: boolean
  oldPath: string | null
  newPath: string | null
  status: DiffFileStatus | null
  isBinary: boolean
  hunks: DiffHunk[]
}

function emptyFile(lineStart: number, contentEnd: number): MutableFile {
  return {
    lineStart,
    contentEnd,
    gitHeader: false,
    ended: false,
    oldPath: null,
    newPath: null,
    status: null,
    isBinary: false,
    hunks: [],
  }
}

function finalize(file: MutableFile): DiffFile {
  let status = file.status
  if (status == null) {
    if (file.oldPath == null && file.newPath != null) {
      status = 'added'
    }
    else if (file.newPath == null && file.oldPath != null) {
      status = 'deleted'
    }
    else {
      status = 'modified'
    }
  }
  return {
    oldPath: status === 'added' ? null : file.oldPath,
    newPath: status === 'deleted' ? null : file.newPath,
    status,
    isBinary: file.isBinary,
    hunks: file.hunks,
  }
}

function hasContent(file: MutableFile): boolean {
  return (
    file.hunks.length > 0
    || file.isBinary
    || file.oldPath != null
    || file.newPath != null
    || file.status != null
  )
}

/**
 * 解析 unified diff（支持 `git diff`、`diff -u`、`diff -ru`、多文件 patch、裸 `@@` hunk）。
 * 无法识别的内容返回空数组，不抛错。
 */
export function readUnifiedDiff(text: string): UnifiedDiffEntry[] {
  const lines = text.split('\n').map(line => line.replace(/\r$/, ''))
  const files: UnifiedDiffEntry[] = []
  let file: MutableFile | null = null
  let hunk: DiffHunk | null = null
  let commandLine: number | null = null
  let oldRemaining = 0
  let newRemaining = 0
  let oldLine = 0
  let newLine = 0

  const keep = (index: number): void => {
    if (file != null) {
      file.contentEnd = index + 1
    }
  }

  const flush = (): void => {
    if (file != null && hasContent(file)) {
      files.push({
        file: finalize(file),
        lineStart: file.lineStart,
        lineEnd: file.contentEnd,
      })
    }
    file = null
    hunk = null
  }

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i]

    if (hunk != null && (oldRemaining > 0 || newRemaining > 0)) {
      const glyph = line[0]
      if (glyph === '\\') {
        keep(i)
        continue
      }
      if (glyph === '+') {
        hunk.lines.push({
          kind: 'added',
          content: line.slice(1),
          oldLineNumber: null,
          newLineNumber: newLine++,
        })
        newRemaining--
        keep(i)
        continue
      }
      if (glyph === '-') {
        hunk.lines.push({
          kind: 'removed',
          content: line.slice(1),
          oldLineNumber: oldLine++,
          newLineNumber: null,
        })
        oldRemaining--
        keep(i)
        continue
      }
      if (glyph === ' ' || line === '') {
        if (line === '' && i === lines.length - 1) {
          continue
        }
        hunk.lines.push({
          kind: 'context',
          content: line.slice(1),
          oldLineNumber: oldLine++,
          newLineNumber: newLine++,
        })
        oldRemaining--
        newRemaining--
        keep(i)
        continue
      }
      hunk = null
    }
    if (hunk != null && line.startsWith('\\')) {
      keep(i)
      continue
    }

    const gitPaths = parseGitHeader(line)
    if (gitPaths != null) {
      flush()
      file = emptyFile(i, i + 1)
      file.gitHeader = true
      file.oldPath = gitPaths.oldPath
      file.newPath = gitPaths.newPath
      continue
    }

    if (
      line.startsWith('--- ')
      && (lines[i + 1]?.startsWith('+++ ') ?? false)
    ) {
      if (file == null || file.hunks.length > 0 || file.isBinary) {
        flush()
        file = emptyFile(commandLine ?? i, i)
      }
      commandLine = null
      const current: MutableFile = file
      current.contentEnd = i + 2
      current.oldPath = cleanPath(line.slice(4), 'a/')
      current.newPath = cleanPath(lines[i + 1].slice(4), 'b/')
      if (current.oldPath == null && current.status == null) {
        current.status = 'added'
      }
      else if (current.newPath == null && current.status == null) {
        current.status = 'deleted'
      }
      i++
      continue
    }

    const header = HUNK_HEADER.exec(line)
    if (header) {
      file ??= emptyFile(i, i)
      file.contentEnd = i + 1
      const oldStart = Number(header[1])
      const oldLines = header[2] == null ? 1 : Number(header[2])
      const newStart = Number(header[3])
      const newLines = header[4] == null ? 1 : Number(header[4])
      const next: DiffHunk = {
        header: line,
        oldStart,
        oldLines,
        newStart,
        newLines,
        lines: [],
      }
      file.hunks.push(next)
      hunk = next
      oldRemaining = oldLines
      newRemaining = newLines
      oldLine = oldLines === 0 ? oldStart + 1 : oldStart
      newLine = newLines === 0 ? newStart + 1 : newStart
      continue
    }

    const binary = parseBinaryLine(line)
    if (
      binary != null
      && (file == null || file.hunks.length > 0 || file.isBinary)
    ) {
      flush()
      const own = emptyFile(i, i + 1)
      own.oldPath = cleanPath(binary.oldPath, 'a/')
      own.newPath = cleanPath(binary.newPath, 'b/')
      own.isBinary = true
      file = own
      continue
    }

    if (line.startsWith('diff ')) {
      commandLine = i
      continue
    }
    commandLine = null
    if (file == null) {
      continue
    }
    const current: MutableFile = file
    if (line === '-- ' || MAIL_START.test(line)) {
      current.ended = true
      continue
    }
    if (current.ended) {
      continue
    }
    if (
      line !== ''
      && current.hunks.length === 0
      && (current.gitHeader || !current.isBinary)
    ) {
      keep(i)
    }
    if (line.startsWith('new file mode')) {
      current.status = 'added'
    }
    else if (line.startsWith('deleted file mode')) {
      current.status = 'deleted'
    }
    else if (line.startsWith('rename from ')) {
      current.oldPath = unquotePath(line.slice('rename from '.length))
      current.status = 'renamed'
    }
    else if (line.startsWith('rename to ')) {
      current.newPath = unquotePath(line.slice('rename to '.length))
      current.status = 'renamed'
    }
    else if (line.startsWith('copy from ')) {
      current.oldPath = unquotePath(line.slice('copy from '.length))
    }
    else if (line.startsWith('copy to ')) {
      current.newPath = unquotePath(line.slice('copy to '.length))
    }
    else if (
      line.startsWith('Binary files ')
      || line === 'GIT binary patch'
    ) {
      current.isBinary = true
      keep(i)
    }
  }

  flush()
  return files
}
