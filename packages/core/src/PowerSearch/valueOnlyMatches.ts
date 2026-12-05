/**
 * 只按值匹配（上游 valueOnlyMatches.ts）：打的文字前面没有字段名时，设了 `isValueOnlyMatchAllowed`
 * 的运算符用完整条件来回答——一行自由文字、标签里有词以它开头的枚举值，或它的搜索源返回的条目。
 *
 * 每个字段最多三行，再多就跟一行「更多」，选它打开这个字段的值编辑器。这些行不算进 `maxSearchResults`。
 * 每个不同的搜索源在文字停稳 150ms 后只问一次，它的字段按配置顺序接在后面；新的查询取消等待和还没回来的请求。
 */
import type { SearchableItem, SearchContext, SearchSource } from '../composables/useAsyncSource.js'
import type { PowerSearchMessages } from '../locale/messages/power-search.js'
import type { PowerSearchLookup } from './config.js'
import type { EnumItem, FilterValue, PowerSearchField, PowerSearchItem, PowerSearchOperator } from './types.js'
import { characterCount } from '../utils/characters.js'
import { foldForTypeahead } from '../utils/typeaheadMatch.js'
import { unicodeRegExp } from '../utils/unicodeRegExp.js'
import { resolveOperatorLabel } from './operators.js'
import { entityListValueOf, stringListValueOf, stringValueOf } from './searchItemValues.js'

/** 没有 `typeaheadMinQueryLength` 的字段，去掉首尾空白后至少这么多个字符才回答。 */
export const VALUE_ONLY_MIN_QUERY_LENGTH = 2
/** 一个字段在「更多」行之前最多列几行。 */
export const VALUE_ONLY_ROWS_PER_FIELD = 3
/** 文字停稳多久才去问搜索源：和值编辑器里的搜索等的一样久。 */
export const VALUE_ONLY_SOURCE_DELAY_MS = 150

const ID_PREFIX = '__value_only__'

/** 还在等搜索源的那次查询。新的查询、选中一行或列表关上时取消它。 */
export interface ValueOnlyPending {
  query: { cancel: () => void } | null
}

/** 一个运算符在字段的只按值匹配里占的部分。 */
interface OperatorPlan {
  readonly operator: PowerSearchOperator
  readonly operatorLabel: string
  /** 加一行，值就是打的文字。 */
  readonly hasFreeTextRow: boolean
  readonly enumRows: readonly PowerSearchItem[]
  /** 用打的文字去问它，返回的条目成为这个运算符的行。 */
  readonly source: SearchSource | null
}

/** 回答这次查询的字段，带着它按顺序列出的运算符。 */
export interface ValueOnlyFieldPlan {
  readonly field: PowerSearchField
  readonly operators: readonly OperatorPlan[]
  /** 有带搜索源的运算符：这个字段的行全部等它。 */
  readonly isSearchSourceField: boolean
}

export interface ValueOnlyPlan {
  /** 列出的顺序：先是不用等搜索源的字段，再是要等的。 */
  readonly fields: readonly ValueOnlyFieldPlan[]
  /** 这次查询要问的每个不同的搜索源，按字段列出的顺序。 */
  readonly sources: readonly SearchSource[]
  /** 去掉首尾空白的文字：搜索源的查询，也是「更多」行带的文字。 */
  readonly text: string
}

/** 文字不以任何可见字段的标签开头（等于标签，或标签加空格开头），不区分大小写。 */
export function isValueOnlyQuery(lookup: PowerSearchLookup, normalizedQuery: string): boolean {
  return !lookup.getVisibleFields().some((field) => {
    const label = field.label.toLowerCase()
    return normalizedQuery === label || normalizedQuery.startsWith(`${label} `)
  })
}

const WORD_BOUNDARY = unicodeRegExp('[\\s\\p{P}]')

/**
 * 标签里有词以文字开头的枚举值（两边都折叠过）：整个标签相等的在前，标签以它开头的其次，
 * 其余在后，每一档按配置顺序。
 */
function matchEnumValues(values: readonly EnumItem[], text: string): EnumItem[] {
  const folded = foldForTypeahead(text)
  if (folded === '')
    return []
  const tiers: [EnumItem[], EnumItem[], EnumItem[]] = [[], [], []]
  for (const item of values) {
    const label = foldForTypeahead(item.label.trim())
    if (label === folded) {
      tiers[0].push(item)
      continue
    }
    if (label.startsWith(folded)) {
      tiers[1].push(item)
      continue
    }
    let index = label.indexOf(folded, 1)
    while (index > 0) {
      if (WORD_BOUNDARY.test(label[index - 1]!)) {
        tiers[2].push(item)
        break
      }
      index = label.indexOf(folded, index + 1)
    }
  }
  return tiers.flat()
}

function rowId(fieldKey: string, ...parts: string[]): string {
  return [ID_PREFIX, fieldKey, ...parts].join(':')
}

/** 这个配置里有没有允许值匹配的字段、带着选择加入的运算符。 */
export function hasValueOnlyOptIn(lookup: PowerSearchLookup): boolean {
  return lookup.getVisibleFields().some(field => field.isValueMatchAllowed !== false
    && field.operators.some(operator => operator.isValueOnlyMatchAllowed === true))
}

/** 字段关了值匹配、运算符却选择加入的组合：开发期警告用。 */
export function findDisallowedOptIns(lookup: PowerSearchLookup): { field: string, operator: string }[] {
  return lookup.getVisibleFields().flatMap(field => field.isValueMatchAllowed === false
    ? field.operators.filter(operator => operator.isValueOnlyMatchAllowed === true).map(operator => ({ field: field.key, operator: operator.key }))
    : [])
}

function planOperator(field: PowerSearchField, operator: PowerSearchOperator, text: string, messages: PowerSearchMessages): OperatorPlan | null {
  const value = operator.value
  const operatorLabel = resolveOperatorLabel(operator, messages)
  let hasFreeTextRow = false
  let enumRows: PowerSearchItem[] = []
  let source: SearchSource | null = null
  if (value.type === 'string') {
    source = value.searchSource ?? null
    hasFreeTextRow = source == null
  }
  else if (value.type === 'string_list') {
    source = value.searchSource ?? null
    hasFreeTextRow = source == null || value.isArbitraryStringAllowed === true
  }
  else if (value.type === 'entity_list') {
    source = value.searchSource ?? null
  }
  else if (value.type === 'enum' || value.type === 'enum_list') {
    const isList = value.type === 'enum_list'
    enumRows = matchEnumValues(value.values, text).map(item => ({
      id: rowId(field.key, operator.key, 'value', item.value),
      label: messages.valueOnlyMatch.value(field.label, operatorLabel, item.label),
      auxiliaryData: {
        fieldKey: field.key,
        operatorKey: operator.key,
        filterValue: isList ? { type: 'enum_list', value: [item.value] } : { type: 'enum', value: item.value },
      },
    }))
  }
  return hasFreeTextRow || enumRows.length > 0 || source != null
    ? { operator, operatorLabel, hasFreeTextRow, enumRows, source }
    : null
}

/**
 * 一次查询的只按值匹配，查询不是只打值时返回 null。内容搜索那一行提交的条件和内容字段的默认运算符一样，
 * 所以那一行在时，这个运算符不再加行。
 */
export function planValueOnlyMatches(
  lookup: PowerSearchLookup,
  query: string,
  messages: PowerSearchMessages,
  options: { readonly hasContentSearchRow: boolean },
): ValueOnlyPlan | null {
  const text = query.trim()
  if (text === '' || !isValueOnlyQuery(lookup, text.toLowerCase()))
    return null
  const contentFieldKey = lookup.config.contentSearchFieldKey
  const contentOperatorKey = options.hasContentSearchRow && contentFieldKey != null
    ? lookup.getDefaultOperator(contentFieldKey)?.key
    : undefined
  const textLength = characterCount(text)
  const fields: ValueOnlyFieldPlan[] = []
  for (const field of lookup.getVisibleFields()) {
    if (field.isValueMatchAllowed === false || textLength < (field.typeaheadMinQueryLength ?? VALUE_ONLY_MIN_QUERY_LENGTH))
      continue
    const operators: OperatorPlan[] = []
    for (const operator of field.operators) {
      if (operator.isValueOnlyMatchAllowed !== true || (field.key === contentFieldKey && operator.key === contentOperatorKey))
        continue
      const plan = planOperator(field, operator, text, messages)
      if (plan != null)
        operators.push(plan)
    }
    if (operators.length > 0)
      fields.push({ field, operators, isSearchSourceField: operators.some(plan => plan.source != null) })
  }
  const ordered = [...fields.filter(plan => !plan.isSearchSourceField), ...fields.filter(plan => plan.isSearchSourceField)]
  const sources: SearchSource[] = []
  for (const plan of ordered) {
    for (const { source } of plan.operators) {
      if (source != null && !sources.includes(source))
        sources.push(source)
    }
  }
  return { fields: ordered, sources, text }
}

/** 一个搜索源条目给这个运算符提交的值：和它的值编辑器存的一样。 */
function sourceItemValue(operator: PowerSearchOperator, item: SearchableItem): FilterValue | null {
  const { type } = operator.value
  if (type === 'string')
    return stringValueOf(item)
  if (type === 'string_list')
    return stringListValueOf([item])
  if (type === 'entity_list')
    return entityListValueOf([item])
  return null
}

/**
 * 一个字段的行，按运算符顺序。超过三行时只留三行，后面跟一行「更多」，它的运算符是第一条被藏起的行的。
 * `answers` 是已经回来的搜索源给的条目。
 */
export function buildFieldRows(
  plan: ValueOnlyFieldPlan,
  query: string,
  text: string,
  answers: ReadonlyMap<SearchSource, readonly SearchableItem[]>,
  maxSourceItems: number,
  messages: PowerSearchMessages,
): PowerSearchItem[] {
  const { field } = plan
  const rows: PowerSearchItem[] = []
  for (const { operator, operatorLabel, hasFreeTextRow, enumRows, source } of plan.operators) {
    if (hasFreeTextRow) {
      rows.push({
        id: rowId(field.key, operator.key, 'text'),
        label: messages.valueOnlyMatch.text(field.label, operatorLabel, query),
        auxiliaryData: {
          fieldKey: field.key,
          operatorKey: operator.key,
          filterValue: operator.value.type === 'string_list' ? { type: 'string_list', value: [query] } : { type: 'string', value: query },
        },
      })
    }
    rows.push(...enumRows)
    const items = source != null ? (answers.get(source) ?? []) : []
    for (const item of items.slice(0, maxSourceItems)) {
      const filterValue = sourceItemValue(operator, item)
      if (filterValue == null)
        continue
      rows.push({
        id: rowId(field.key, operator.key, 'item', item.id),
        label: messages.valueOnlyMatch.value(field.label, operatorLabel, item.label),
        auxiliaryData: { fieldKey: field.key, operatorKey: operator.key, filterValue },
      })
    }
  }
  if (rows.length <= VALUE_ONLY_ROWS_PER_FIELD)
    return rows
  return [
    ...rows.slice(0, VALUE_ONLY_ROWS_PER_FIELD),
    {
      id: rowId(field.key, 'more'),
      label: messages.valueOnlyMatch.more(field.label, text),
      auxiliaryData: {
        fieldKey: field.key,
        operatorKey: rows[VALUE_ONLY_ROWS_PER_FIELD]!.auxiliaryData?.operatorKey,
        openingQuery: text,
      },
    },
  ]
}

function fieldSources(plan: ValueOnlyFieldPlan): SearchSource[] {
  return plan.operators.flatMap(({ source }) => (source != null ? [source] : []))
}

const NO_ANSWERS: ReadonlyMap<SearchSource, readonly SearchableItem[]> = new Map()

export interface ValueOnlyQueryOptions {
  lookup: PowerSearchLookup
  query: string
  messages: PowerSearchMessages
  typedRows: PowerSearchItem[]
  hasContentSearchRow: boolean
  maxSourceItems: number
  context: SearchContext<PowerSearchItem> | undefined
  pending: ValueOnlyPending
}

/**
 * 打字查询的行，后面接只按值匹配。不用等搜索源的行马上列出；有要等搜索源的字段时返回 Promise，
 * 搜索源回答后才落定，`pending` 让新的查询能取消它。
 */
export function withValueOnlyMatches(options: ValueOnlyQueryOptions): PowerSearchItem[] | Promise<PowerSearchItem[]> {
  const { lookup, query, messages, typedRows, maxSourceItems, context, pending } = options
  const plan = planValueOnlyMatches(lookup, query, messages, { hasContentSearchRow: options.hasContentSearchRow })
  if (plan == null)
    return typedRows
  const noSourceRows = plan.fields
    .filter(field => !field.isSearchSourceField)
    .flatMap(field => buildFieldRows(field, query, plan.text, NO_ANSWERS, maxSourceItems, messages))
  const shown = [...typedRows, ...noSourceRows]
  if (plan.sources.length === 0)
    return shown
  const request = askSources(plan, query, shown, maxSourceItems, messages, context)
  pending.query = request
  return request.promise.finally(() => {
    if (pending.query === request)
      pending.query = null
  })
}

/**
 * 停稳之后每个不同的搜索源只问一次。要等搜索源的字段只在它前面的字段都回来之后才接上，
 * 所以后一份列表只会往后加行。
 */
function askSources(
  plan: ValueOnlyPlan,
  query: string,
  shown: readonly PowerSearchItem[],
  maxSourceItems: number,
  messages: PowerSearchMessages,
  context: SearchContext<PowerSearchItem> | undefined,
): { promise: Promise<PowerSearchItem[]>, cancel: () => void } {
  const sourceFields = plan.fields.filter(field => field.isSearchSourceField)
  const answers = new Map<SearchSource, readonly SearchableItem[]>()
  const working = new Set<SearchSource>()
  let isCancelled = false
  let timer: ReturnType<typeof setTimeout> | null = null
  let list = [...shown]
  let joinedFields = 0
  let reject: (reason: Error) => void = () => {}
  const promise = new Promise<PowerSearchItem[]>((resolve, rejectPromise) => {
    reject = rejectPromise
    const settle = (source: SearchSource, items: readonly SearchableItem[]): void => {
      if (isCancelled)
        return
      working.delete(source)
      answers.set(source, items)
      const joinedBefore = joinedFields
      while (joinedFields < sourceFields.length && fieldSources(sourceFields[joinedFields]!).every(each => answers.has(each))) {
        list = [...list, ...buildFieldRows(sourceFields[joinedFields]!, query, plan.text, answers, maxSourceItems, messages)]
        joinedFields++
      }
      if (joinedFields === sourceFields.length)
        resolve(list)
      else if (joinedFields > joinedBefore)
        context?.update(list)
    }
    timer = setTimeout(() => {
      timer = null
      for (const source of plan.sources) {
        working.add(source)
        let answer: SearchableItem[] | PromiseLike<SearchableItem[]>
        try {
          answer = source.search(plan.text)
        }
        catch {
          answer = []
        }
        Promise.resolve(answer).then(items => settle(source, items), () => settle(source, []))
      }
    }, VALUE_ONLY_SOURCE_DELAY_MS)
  })
  context?.update(list)
  return {
    promise,
    cancel() {
      if (isCancelled)
        return
      isCancelled = true
      if (timer != null)
        clearTimeout(timer)
      for (const source of working)
        source.cancel?.()
      working.clear()
      reject(new Error('The value-only query was superseded.'))
    },
  }
}
