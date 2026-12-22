/**
 * @file rows.ts
 * @output buildCells、buildUnifiedRows、buildSplitRows、lineRef、refKey 及行模型类型
 * @position CodeDiff 内部模块
 */

import type { VNodeChild } from 'vue'
import type { CodeLanguage } from '../Code/grammar.js'
import type { TokenLine } from '../Code/types.js'
import type { DiffFile, DiffLine } from './diffTypes.js'
import type { InlineDiffGranularity, InlineRange } from './inlineDiff.js'
import type { CodeGroup } from './lineParts.js'
import type { CodeDiffInlineHighlight, CodeDiffLineRef } from './types.js'
import { tokenize } from '../Code/tokenizer.js'
import { diffInlineRanges } from './inlineDiff.js'
import { buildLineGroups } from './lineParts.js'

export interface LineCell {
  line: DiffLine
  ref: CodeDiffLineRef
  tokens: TokenLine
  emphasis: ReadonlyArray<InlineRange>
  groups: CodeGroup[]
  note?: VNodeChild | null
}

/** 整块替换折叠行的控制状态。 */
export interface ReplacedBlockFold {
  hunkIndex: number
  at: number
  changedLines: number
  isExpanded: boolean
}

export interface HunkCells {
  cells: LineCell[]
  fold: ReplacedBlockFold | null
}

export interface FoldRow {
  type: 'fold'
  key: string
  fold: ReplacedBlockFold
}

export type UnifiedRow
  = | { type: 'hunk', key: string, header: string }
    | { type: 'line', key: string, cell: LineCell }
    | FoldRow

export type SplitRow
  = | { type: 'hunk', key: string, header: string }
    | { type: 'pair', key: string, old: LineCell | null, new: LineCell | null }
    | FoldRow

/** 超过该变更行数时默认折叠整个文件（不含已独立折叠的整块替换 hunk）。 */
export const MAX_UNFOLDED_CHANGED_LINES = 2000

export function lineRef(line: DiffLine): CodeDiffLineRef | null {
  const isRemoved = line.kind === 'removed'
  const lineNumber = isRemoved ? line.oldLineNumber : line.newLineNumber
  return lineNumber == null
    ? null
    : {
        side: isRemoved ? 'old' : 'new',
        lineNumber,
        kind: line.kind,
        text: line.content,
      }
}

export function refKey(ref: CodeDiffLineRef): string {
  return `${ref.side}:${ref.lineNumber}`
}

function addInlineEmphasis(cells: LineCell[], granularity: InlineDiffGranularity): void {
  let i = 0
  while (i < cells.length) {
    if (cells[i].line.kind !== 'removed') {
      i++
      continue
    }
    const removed: LineCell[] = []
    const added: LineCell[] = []
    while (i < cells.length && cells[i].line.kind === 'removed')
      removed.push(cells[i++])
    while (i < cells.length && cells[i].line.kind === 'added')
      added.push(cells[i++])
    const pairs = Math.min(removed.length, added.length)
    for (let r = 0; r < pairs; r++) {
      const ranges = diffInlineRanges(
        removed[r].line.content,
        added[r].line.content,
        granularity,
      )
      removed[r].emphasis = ranges.old
      added[r].emphasis = ranges.new
    }
  }
}

function tokenizeRun(
  lines: ReadonlyArray<DiffLine>,
  language: string | CodeLanguage,
): TokenLine[] {
  if (language === 'plaintext')
    return lines.map(() => [])
  const sideText = (kind: 'added' | 'removed'): string =>
    lines.filter(line => line.kind !== kind).map(line => line.content).join('\n')
  const oldTokens = tokenize(sideText('added'), language)
  const newTokens = tokenize(sideText('removed'), language)
  let oldIndex = 0
  let newIndex = 0
  return lines.map((line) => {
    if (line.kind === 'removed')
      return oldTokens[oldIndex++] ?? []
    if (line.kind === 'added')
      return newTokens[newIndex++] ?? []
    oldIndex++
    return newTokens[newIndex++] ?? []
  })
}

export function buildCells(
  file: DiffFile,
  language: string | CodeLanguage,
  inlineHighlight: CodeDiffInlineHighlight,
  expandedBlocks: ReadonlySet<number> = new Set(),
): HunkCells[] {
  return file.hunks.map((hunk, hunkIndex) => {
    const cells: LineCell[] = []
    const addRun = (lines: ReadonlyArray<DiffLine>): void => {
      const tokens = tokenizeRun(lines, language)
      lines.forEach((line, i) => {
        const ref = lineRef(line)
        if (ref != null)
          cells.push({ line, ref, tokens: tokens[i] ?? [], emphasis: [], groups: [] })
      })
    }
    const finish = (fold: ReplacedBlockFold | null): HunkCells => {
      for (const cell of cells)
        cell.groups = buildLineGroups(cell.line.content, cell.tokens, cell.emphasis)
      return { cells, fold }
    }

    const changeStart = hunk.isReplacedBlock === true
      ? hunk.lines.findIndex(line => line.kind !== 'context')
      : -1
    if (changeStart === -1) {
      addRun(hunk.lines)
      if (inlineHighlight !== 'none')
        addInlineEmphasis(cells, inlineHighlight)
      return finish(null)
    }

    const isExpanded = expandedBlocks.has(hunkIndex)
    const changedLines = hunk.lines.filter(line => line.kind !== 'context').length
    if (isExpanded) {
      addRun(hunk.lines)
      const at = cells.findIndex(cell => cell.line.kind !== 'context')
      return finish({ hunkIndex, at, changedLines, isExpanded })
    }
    // 折叠时首尾上下文分开分词，避免被隐藏行里的注释或字符串影响着色。
    addRun(hunk.lines.slice(0, changeStart))
    const at = cells.length
    addRun(hunk.lines.slice(changeStart + changedLines))
    return finish({ hunkIndex, at, changedLines, isExpanded })
  })
}

export function buildUnifiedRows(file: DiffFile, cells: HunkCells[]): UnifiedRow[] {
  const rows: UnifiedRow[] = []
  file.hunks.forEach((hunk, h) => {
    rows.push({ type: 'hunk', key: `h${h}`, header: hunk.header })
    const { cells: hunkCells, fold } = cells[h]!
    hunkCells.forEach((cell, i) => {
      if (fold != null && fold.at === i)
        rows.push({ type: 'fold', key: `h${h}f`, fold })
      rows.push({ type: 'line', key: `h${h}l${i}`, cell })
    })
    if (fold != null && fold.at === hunkCells.length)
      rows.push({ type: 'fold', key: `h${h}f`, fold })
  })
  return rows
}

export function buildSplitRows(file: DiffFile, cells: HunkCells[]): SplitRow[] {
  const rows: SplitRow[] = []
  file.hunks.forEach((hunk, h) => {
    rows.push({ type: 'hunk', key: `h${h}`, header: hunk.header })
    const { cells: hunkCells, fold } = cells[h]!
    let i = 0
    while (i < hunkCells.length) {
      if (fold != null && fold.at === i)
        rows.push({ type: 'fold', key: `h${h}f`, fold })
      const cell = hunkCells[i]
      if (cell.line.kind === 'context') {
        rows.push({ type: 'pair', key: `h${h}l${i}`, old: cell, new: cell })
        i++
        continue
      }
      const removed: LineCell[] = []
      const added: LineCell[] = []
      while (i < hunkCells.length && hunkCells[i].line.kind === 'removed')
        removed.push(hunkCells[i++])
      while (i < hunkCells.length && hunkCells[i].line.kind === 'added')
        added.push(hunkCells[i++])
      const count = Math.max(removed.length, added.length)
      for (let r = 0; r < count; r++) {
        rows.push({
          type: 'pair',
          key: `h${h}l${i}r${r}`,
          old: removed[r] ?? null,
          new: added[r] ?? null,
        })
      }
    }
    if (fold != null && fold.at === hunkCells.length)
      rows.push({ type: 'fold', key: `h${h}f`, fold })
  })
  return rows
}
