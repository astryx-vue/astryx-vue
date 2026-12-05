/** 书写方向。 */
export type TextDirection = 'ltr' | 'rtl'

/**
 * ICU 按从右往左书写的文字（script）。有的引擎（Firefox）的 `Intl.Locale` 没有文字信息，
 * 这时按语言最可能用的文字判断，服务端和浏览器得到同一个方向。
 */
const RIGHT_TO_LEFT_SCRIPTS = new Set([
  'Adlm',
  'Arab',
  'Armi',
  'Avst',
  'Chrs',
  'Cprt',
  'Elym',
  'Gara',
  'Hatr',
  'Hebr',
  'Hung',
  'Khar',
  'Lydi',
  'Mand',
  'Mani',
  'Mend',
  'Merc',
  'Mero',
  'Narb',
  'Nbat',
  'Nkoo',
  'Orkh',
  'Ougr',
  'Palm',
  'Phli',
  'Phlp',
  'Phnx',
  'Prti',
  'Rohg',
  'Samr',
  'Sarb',
  'Sidt',
  'Sogd',
  'Sogo',
  'Syrc',
  'Thaa',
  'Yezi',
])

interface TextInfo {
  direction?: string
}

/** 新引擎是 `getTextInfo()` 方法，老一些的引擎是 `textInfo` 访问器。 */
interface LocaleWithTextInfo extends Intl.Locale {
  getTextInfo?: () => TextInfo
  textInfo?: TextInfo
}

/**
 * 由语言标签推导书写方向。`ar-SA`、`he`、`pa-Arab` 这类得到 `rtl`，其余得到 `ltr`。
 * 先读 `Intl.Locale` 的文字信息；引擎没有时，按语言最可能用的文字判断。解析不了的标签按 `ltr` 处理。
 */
export function getLocaleDirection(locale: string): TextDirection {
  const tag = locale.trim()
  if (tag === '')
    return 'ltr'

  let parsed: LocaleWithTextInfo
  try {
    parsed = new Intl.Locale(tag) as LocaleWithTextInfo
  }
  catch {
    return 'ltr'
  }

  const direction = (typeof parsed.getTextInfo === 'function' ? parsed.getTextInfo() : parsed.textInfo)?.direction
  if (direction === 'rtl' || direction === 'ltr')
    return direction

  const script = parsed.maximize().script
  return script != null && RIGHT_TO_LEFT_SCRIPTS.has(script) ? 'rtl' : 'ltr'
}
