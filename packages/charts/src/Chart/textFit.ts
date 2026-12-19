const SPACE_EM = 0.25
const NARROW_EM = 0.4
const LOWER_EM = 0.62
const UPPER_EM = 0.78
const WIDE_LATIN_EM = 0.95
const PUNCTUATION_EM = 0.85
const DASH_EM = 1.1
const WIDE_EM = 1
const EMOJI_EM = 1.25
const RIGHT_TO_LEFT_EM = 0.75
const INDIC_THAI_EM = 0.7

const ELLIPSIS = '…'
const NARROW = new Set(Array.from('iljI.,:;\'!|frt()[]{}/\\"`-'))
const WIDE_LATIN = new Set(Array.from('mwMW@%'))
const DASHES = new Set(['—', '–', '→', ELLIPSIS])

const SPACE = /^\s$/u
const WIDE = /^[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}\p{Script=Hangul}\u3000-\u303F\uFF00-\uFFEF]/u
const RIGHT_TO_LEFT = /^[\p{Script=Arabic}\p{Script=Hebrew}]/u
const INDIC_THAI = /^[\p{Script=Devanagari}\p{Script=Bengali}\p{Script=Gurmukhi}\p{Script=Gujarati}\p{Script=Oriya}\p{Script=Tamil}\p{Script=Telugu}\p{Script=Kannada}\p{Script=Malayalam}\p{Script=Thai}]/u
const UPPER = /^\p{Lu}/u
const LOWER = /^[\p{Ll}\p{Lo}\p{Lm}\p{Lt}\p{Nd}\p{M}]/u
const PUNCTUATION = /^[\p{P}\p{S}]/u

/** 保守估计一个用户感知字符在 12px 图表文字里的宽度，避免依赖浏览器测量 SVG。 */
function characterEm(character: string): number {
  const codePoint = character.codePointAt(0) ?? 0
  if (SPACE.test(character))
    return SPACE_EM
  if (codePoint >= 0x1F000 || (codePoint >= 0x2600 && codePoint <= 0x27BF))
    return EMOJI_EM
  if (DASHES.has(character))
    return DASH_EM
  if (NARROW.has(character))
    return NARROW_EM
  if (WIDE_LATIN.has(character))
    return WIDE_LATIN_EM
  if (WIDE.test(character))
    return WIDE_EM
  if (RIGHT_TO_LEFT.test(character))
    return RIGHT_TO_LEFT_EM
  if (INDIC_THAI.test(character))
    return INDIC_THAI_EM
  if (UPPER.test(character))
    return UPPER_EM
  if (LOWER.test(character))
    return LOWER_EM
  if (PUNCTUATION.test(character))
    return PUNCTUATION_EM
  return WIDE_EM
}

const characterSegmenter = typeof Intl.Segmenter === 'function'
  ? new Intl.Segmenter(undefined, { granularity: 'grapheme' })
  : null

/** 没有 Segmenter 时不拆开可能由多个码位组成的字符，整段只能全画或不画。 */
function splitCharacters(text: string): string[] {
  return characterSegmenter
    ? Array.from(characterSegmenter.segment(text), part => part.segment)
    : [text]
}

function unitEm(unit: string): number {
  if (characterSegmenter)
    return characterEm(unit)
  let em = 0
  for (const codePoint of unit)
    em += characterEm(codePoint)
  return em
}

export interface FittedText {
  /** 实际画出的完整文字，或开头若干字符加省略号。 */
  readonly text: string
  /** 这段文字的估算宽度。 */
  readonly width: number
  readonly isShortened: boolean
}

/** 估算文字在给定字号下的宽度。 */
export function estimateTextWidth(text: string, fontSize: number): number {
  let em = 0
  for (const unit of splitCharacters(text))
    em += unitEm(unit)
  return em * fontSize
}

/** 把文字装进一段水平长度；连一个字符加省略号都放不下时不画。 */
export function fitText(text: string, length: number, fontSize: number): FittedText | null {
  const characters = splitCharacters(text)
  const widths = characters.map(character => unitEm(character) * fontSize)
  const total = widths.reduce((sum, width) => sum + width, 0)
  if (total <= length)
    return { text, width: total, isShortened: false }

  let width = characterEm(ELLIPSIS) * fontSize
  let kept = 0
  while (kept < characters.length && width + widths[kept]! <= length) {
    width += widths[kept]!
    kept++
  }
  if (kept === 0)
    return null
  return {
    text: `${characters.slice(0, kept).join('')}…`,
    width,
    isShortened: true,
  }
}
