/**
 * @file inlineDiff.ts
 * @output diffInlineRanges、InlineRange、InlineDiffGranularity、InlineDiffResult
 * @position CodeDiff 内部模块，复用 editScript.ts 计算行内词级或字符级变更范围
 */

import { editScript, MAX_EDIT_DISTANCE } from './editScript.js'

/** 行内半开区间 `[start, end)`（UTF-16 下标）。 */
export type InlineRange = readonly [start: number, end: number]

/** 行内对比粒度：按词或按字符。 */
export type InlineDiffGranularity = 'word' | 'char'

export interface InlineDiffResult {
  /** 删除行（旧行）里的变更范围。 */
  old: InlineRange[]
  /** 新增行（新行）里的变更范围。 */
  new: InlineRange[]
}

/** token × token 上限，防止超长压缩行阻塞渲染；超过时退化为仅行底色提示。 */
const MAX_CELLS = 250_000

const EMPTY: InlineDiffResult = { old: [], new: [] }

interface Piece {
  text: string
  start: number
  end: number
}

const WORD_PATTERN = /\w+|\s+|[^\w\s]/gu

function split(line: string, granularity: InlineDiffGranularity): Piece[] {
  if (granularity === 'char') {
    let offset = 0
    return Array.from(line, (text) => {
      const start = offset
      offset += text.length
      return { text, start, end: offset }
    })
  }
  const pieces: Piece[] = []
  for (const match of line.matchAll(WORD_PATTERN)) {
    const start = match.index ?? 0
    pieces.push({ text: match[0], start, end: start + match[0].length })
  }
  return pieces
}

function isBlank(text: string): boolean {
  return text.trim() === ''
}

function toRanges(
  pieces: Piece[],
  changed: boolean[],
  granularity: InlineDiffGranularity,
): InlineRange[] {
  const ranges: Array<[number, number]> = []
  let i = 0
  while (i < pieces.length) {
    if (!changed[i]) {
      i++
      continue
    }
    const start = pieces[i].start
    let end = pieces[i].end
    i++
    while (i < pieces.length) {
      if (changed[i]) {
        end = pieces[i].end
        i++
        continue
      }
      if (
        granularity === 'word'
        && isBlank(pieces[i].text)
        && i + 1 < pieces.length
        && changed[i + 1]
      ) {
        end = pieces[i + 1].end
        i += 2
        continue
      }
      break
    }
    if (pieces.some(p => p.start >= start && p.end <= end && !isBlank(p.text))) {
      ranges.push([start, end])
    }
  }
  return ranges
}

/** 较短行中非空白字符的最低重合比例；低于该值视作无关行，不再标行内高亮。 */
const MIN_SHARED_RATIO = 0.5

function contentLength(pieces: Piece[]): number {
  let length = 0
  for (const piece of pieces) {
    if (!isBlank(piece.text)) {
      length += piece.text.length
    }
  }
  return length
}

export function diffInlineRanges(
  oldLine: string,
  newLine: string,
  granularity: InlineDiffGranularity,
): InlineDiffResult {
  if (oldLine === newLine) {
    return EMPTY
  }
  const a = split(oldLine, granularity)
  const b = split(newLine, granularity)
  const n = a.length
  const m = b.length
  if (n === 0 || m === 0 || n * m > MAX_CELLS) {
    return EMPTY
  }

  const script = editScript(
    a.map(piece => piece.text),
    b.map(piece => piece.text),
  )
  if (script.isReplacedBlock) {
    return EMPTY
  }
  // editScript 对单侧为空的中段会跳过编辑距离上限，此处补做检查。
  const kept = script.ops.filter(op => op.kind === 'context').length
  if (n + m - 2 * kept > MAX_EDIT_DISTANCE) {
    return EMPTY
  }
  const oldChanged = Array.from<boolean>({ length: n }).fill(true)
  const newChanged = Array.from<boolean>({ length: m }).fill(true)
  let shared = 0
  for (const op of script.ops) {
    if (op.kind === 'context') {
      oldChanged[op.a] = false
      newChanged[op.b] = false
      if (!isBlank(a[op.a].text)) {
        shared += a[op.a].text.length
      }
    }
  }
  const shorter = Math.min(contentLength(a), contentLength(b))
  if (shared === 0 || shared < shorter * MIN_SHARED_RATIO) {
    return EMPTY
  }
  return {
    old: toRanges(a, oldChanged, granularity),
    new: toRanges(b, newChanged, granularity),
  }
}
