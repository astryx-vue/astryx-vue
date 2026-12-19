/**
 * 可在折行时作为行尾断点的文本片段。
 *
 * 带空格文本只在空格处切分，词内和连字符后都不会断开；
 * 中文、日文、泰文等无空格书写系统还会按 locale 做词切分，
 * 没有词切分能力时退化为按用户感知字符切分。
 */
export interface BreakUnit {
  /** 不包含前后空格的文本片段。 */
  readonly text: string
  /** 该片段与前一片段之间是否有空格分隔。 */
  readonly spaceBefore: boolean
}

const UNSPACED = /[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}\p{Script=Thai}\p{Script=Lao}\p{Script=Khmer}\p{Script=Myanmar}\u3000-\u303F\uFF00-\uFFEF]/u

const SPACES = /\s+/u

const graphemes = typeof Intl.Segmenter === 'function'
  ? new Intl.Segmenter(undefined, { granularity: 'grapheme' })
  : null

function splitCharacters(text: string): string[] {
  return graphemes
    ? Array.from(graphemes.segment(text), part => part.segment)
    : Array.from(text)
}

function wordSegmenter(locale: string): {
  segment: (text: string) => Iterable<{ segment: string }>
} | null {
  if (typeof Intl.Segmenter !== 'function')
    return null
  try {
    return new Intl.Segmenter(locale, { granularity: 'word' })
  }
  catch {
    return null
  }
}

/** 返回非空字符串的首个码位。 */
function firstCodePoint(text: string): string {
  return String.fromCodePoint(text.codePointAt(0) ?? 0)
}

/** 返回非空字符串的末尾码位，正确保留代理对。 */
function lastCodePoint(text: string): string {
  const low = text.charCodeAt(text.length - 1)
  const high = text.charCodeAt(text.length - 2)
  const isPair = low >= 0xDC00 && low <= 0xDFFF && high >= 0xD800 && high <= 0xDBFF
  return text.slice(isPair ? -2 : -1)
}

/**
 * 切分一段不含空格的连续文本：只有相邻两端至少一侧属于无空格书写系统时才允许断开，
 * 混排在其中的拉丁词保持完整。每步只读首尾码位，整体时间复杂度保持线性。
 */
function splitRun(
  run: string,
  pieces: readonly string[],
  spaceBefore: boolean,
): BreakUnit[] {
  const units: BreakUnit[] = []
  let current = ''
  // 缓存 current 的最后一个码位，避免反复扫描长片段。
  let before = ''
  for (const piece of pieces) {
    if (piece === '')
      continue
    if (current === '') {
      current = piece
      before = lastCodePoint(piece)
      continue
    }
    if (UNSPACED.test(before) || UNSPACED.test(firstCodePoint(piece))) {
      units.push({
        text: current,
        spaceBefore: units.length === 0 && spaceBefore,
      })
      current = piece
    }
    else {
      current += piece
    }
    before = lastCodePoint(piece)
  }
  if (current !== '' || run === '')
    units.push({ text: current, spaceBefore: units.length === 0 && spaceBefore })
  return units
}

/**
 * 按顺序返回 `text` 在折行时可作为行尾断点的片段列表。
 * 空格仅通过 `spaceBefore` 标记，不包含在任何片段的 `text` 中。
 */
export function breakUnits(text: string, locale: string): BreakUnit[] {
  const runs = text.split(SPACES).filter(run => run !== '')
  const leadingSpace = SPACES.test(text.charAt(0))
  const segmenter = runs.some(run => UNSPACED.test(run))
    ? wordSegmenter(locale)
    : null
  const units: BreakUnit[] = []
  runs.forEach((run, index) => {
    const spaceBefore = index > 0 || leadingSpace
    if (!UNSPACED.test(run)) {
      units.push({ text: run, spaceBefore })
      return
    }
    const pieces = segmenter
      ? Array.from(segmenter.segment(run), part => part.segment)
      : splitCharacters(run)
    units.push(...splitRun(run, pieces, spaceBefore))
  })
  return units
}
