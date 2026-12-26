import type { TranslatorValues } from '@astryx-vue/core'
import { useLocale, useTranslator } from '@astryx-vue/core'

/**
 * 图表里给读屏软件念的几句话。
 *
 * 原版把这些文案放在 core 的 `locales/*.json` 里，用 `@astryx.chart.*` 这类键取。
 * 我们 core 的文案目录还没收录图表（图表的键在 `upstreamMap` 里没有对应项），
 * 所以这里先自带一份中英文兜底：core 认得出这个键就用 core 的译文，认不出就用兜底。
 * 以后 core 把键补上，兜底自动失效，不用改这里。
 */

export type ChartMessageKey
  = | '@astryx.chart.label'
    | '@astryx.chart.labelWithSeries'
    | '@astryx.chart.dataTableCaption'
    | '@astryx.chart.dataSummaryCaption'
    | '@astryx.chart.dataSummaryEntry'
    | '@astryx.chart.dataSummaryEntryNoValues'
    | '@astryx.chart.noData'
    | '@astryx.chart.bottomAxisTitle'
    | '@astryx.chart.leftAxisTitle'
    | '@astryx.chartLegend.label'
    | '@astryx.radialChart.radarLabel'
    | '@astryx.radialChart.pieLabel'
    | '@astryx.radialChart.series'
    | '@astryx.radialChart.percentage'
    | '@astryx.radialChart.value'
    | '@astryx.radialChart.share'
    | '@astryx.sankeyChart.label'
    | '@astryx.sankeyChart.from'
    | '@astryx.sankeyChart.to'
    | '@astryx.sankeyChart.value'
    | '@astryx.threeDChart.label'

/** Chart 与 legend 沿用上游文案；radial 按同一语言习惯补充中英文。 */
const FALLBACKS: Record<ChartMessageKey, Record<'en' | 'zh-CN', string>> = {
  '@astryx.chart.label': {
    'en': 'Chart',
    'zh-CN': '图表',
  },
  '@astryx.chart.labelWithSeries': {
    'en': 'Chart of {series} by {xKey}',
    'zh-CN': '按 {xKey} 显示 {series} 的图表',
  },
  '@astryx.chart.dataTableCaption': {
    'en': '{label} data',
    'zh-CN': '{label}的数据',
  },
  '@astryx.chart.dataSummaryCaption': {
    'en': '{label} data summary',
    'zh-CN': '{label}数据摘要',
  },
  '@astryx.chart.dataSummaryEntry': {
    'en': '{name}: {points, number} {points, plural, one {point} other {points}}, from {min} at {minPlace} to {max} at {maxPlace}, {missing, number} missing',
    'zh-CN': '{name}：{points, number} 个数据点，最小值 {min}（位于 {minPlace}），最大值 {max}（位于 {maxPlace}），缺失 {missing, number} 个',
  },
  '@astryx.chart.dataSummaryEntryNoValues': {
    'en': '{name}: {points, number} {points, plural, one {point} other {points}}, {missing, number} missing',
    'zh-CN': '{name}：{points, number} 个数据点，缺失 {missing, number} 个',
  },
  '@astryx.chart.noData': {
    'en': 'No data',
    'zh-CN': '无数据',
  },
  '@astryx.chart.bottomAxisTitle': {
    'en': 'Bottom axis: {title}',
    'zh-CN': '底部坐标轴：{title}',
  },
  '@astryx.chart.leftAxisTitle': {
    'en': 'Left axis: {title}',
    'zh-CN': '左侧坐标轴：{title}',
  },
  '@astryx.chartLegend.label': {
    'en': 'Chart legend',
    'zh-CN': '图表图例',
  },
  '@astryx.radialChart.radarLabel': {
    'en': 'Radar chart of {axes}',
    'zh-CN': '{axes}雷达图',
  },
  '@astryx.radialChart.pieLabel': {
    'en': 'Pie chart of {valueKey}',
    'zh-CN': '{valueKey}饼图',
  },
  '@astryx.radialChart.series': {
    'en': 'Series',
    'zh-CN': '系列',
  },
  '@astryx.radialChart.percentage': {
    'en': 'Percentage',
    'zh-CN': '百分比',
  },
  '@astryx.radialChart.value': {
    'en': 'Value',
    'zh-CN': '数值',
  },
  '@astryx.radialChart.share': {
    'en': 'Share',
    'zh-CN': '占比',
  },
  '@astryx.sankeyChart.label': {
    'en': 'Sankey chart',
    'zh-CN': '桑基图',
  },
  '@astryx.sankeyChart.from': {
    'en': 'From',
    'zh-CN': '来源',
  },
  '@astryx.sankeyChart.to': {
    'en': 'To',
    'zh-CN': '去向',
  },
  '@astryx.sankeyChart.value': {
    'en': 'Value',
    'zh-CN': '数值',
  },
  '@astryx.threeDChart.label': {
    'en': '3D chart of {yKey} by {xKey} and {zKey}',
    'zh-CN': '按 {xKey} 和 {zKey} 显示 {yKey} 的三维图表',
  },
}

const numberFormats = new Map<string, Intl.NumberFormat>()
const pluralRules = new Map<string, Intl.PluralRules>()

function formatLocaleNumber(value: number, locale: string): string {
  let formatter = numberFormats.get(locale)
  if (!formatter) {
    formatter = new Intl.NumberFormat(locale)
    numberFormats.set(locale, formatter)
  }
  return formatter.format(value)
}

function selectPluralForm(value: number, locale: string): Intl.LDMLPluralRule {
  let rules = pluralRules.get(locale)
  if (!rules) {
    rules = new Intl.PluralRules(locale)
    pluralRules.set(locale, rules)
  }
  return rules.select(value)
}

function findClosingBrace(text: string, openIndex: number): number {
  let depth = 0
  for (let i = openIndex; i < text.length; i++) {
    const ch = text[i]
    if (ch === '{')
      depth++
    else if (ch === '}' && --depth === 0)
      return i
  }
  return -1
}

function parsePluralOptions(body: string): Map<string, string> {
  const options = new Map<string, string>()
  let i = 0
  while (i < body.length) {
    while (i < body.length && /\s/.test(body[i]!))
      i++
    const keyStart = i
    while (i < body.length && !/[\s{]/.test(body[i]!))
      i++
    const key = body.slice(keyStart, i)
    while (i < body.length && /\s/.test(body[i]!))
      i++
    if (!key || body[i] !== '{')
      break
    const end = findClosingBrace(body, i)
    if (end === -1)
      break
    options.set(key, body.slice(i + 1, end))
    i = end + 1
  }
  return options
}

/**
 * 格式化兜底文案，支持 `{name}`、`{name, number}` 和 `{name, plural, ...}`。
 * core 收录对应键后 `t(key, values)` 会直接返回 core 的 ICU 格式化结果。
 */
export function formatChartFallback(
  template: string,
  values: TranslatorValues | undefined,
  locale: string,
  pluralNumber?: number,
): string {
  let out = ''
  let i = 0
  while (i < template.length) {
    const ch = template[i]!
    if (ch === '#' && pluralNumber !== undefined) {
      out += formatLocaleNumber(pluralNumber, locale)
      i++
      continue
    }
    if (ch !== '{') {
      out += ch
      i++
      continue
    }
    const end = findClosingBrace(template, i)
    if (end === -1) {
      out += template.slice(i)
      break
    }
    const raw = template.slice(i + 1, end)
    const firstComma = raw.indexOf(',')
    if (firstComma === -1) {
      const name = raw.trim()
      const value = values?.[name]
      out += value === undefined ? template.slice(i, end + 1) : String(value)
      i = end + 1
      continue
    }
    const name = raw.slice(0, firstComma).trim()
    const rest = raw.slice(firstComma + 1)
    const secondComma = rest.indexOf(',')
    const kind = (secondComma === -1 ? rest : rest.slice(0, secondComma)).trim()
    const value = values?.[name]
    if (kind === 'number') {
      const n = Number(value)
      out += Number.isFinite(n)
        ? formatLocaleNumber(n, locale)
        : (value === undefined ? template.slice(i, end + 1) : String(value))
    }
    else if (kind === 'plural' && secondComma !== -1) {
      const n = Number(value)
      const options = parsePluralOptions(rest.slice(secondComma + 1))
      const chosen = (Number.isFinite(n) ? options.get(`=${n}`) : undefined)
        ?? (Number.isFinite(n) ? options.get(selectPluralForm(n, locale)) : undefined)
        ?? options.get('other')
      out += chosen === undefined
        ? template.slice(i, end + 1)
        : formatChartFallback(chosen, values, locale, Number.isFinite(n) ? n : undefined)
    }
    else {
      out += template.slice(i, end + 1)
    }
    i = end + 1
  }
  return out
}

/** 图表文案的翻译函数。 */
export type ChartTranslator = (key: ChartMessageKey, values?: TranslatorValues) => string

/** 取图表文案的翻译函数，优先用 core 的译文，没有就用包内的兜底。 */
export function useChartMessages(): ChartTranslator {
  const { t } = useTranslator()
  const { locale } = useLocale()

  return (key, values) => {
    const translated = t(key, values)
    if (translated !== key)
      return translated
    const table = FALLBACKS[key]
    const fallbackLocale = locale.value === 'zh-CN' ? 'zh-CN' : 'en'
    return formatChartFallback(table[fallbackLocale], values, locale.value)
  }
}
