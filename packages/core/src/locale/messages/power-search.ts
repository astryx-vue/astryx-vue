import type { AstryxLocale } from '../types.js'
import { englishPlural, formatCount } from './shared.js'

export interface PowerSearchOperatorMessages {
  contains: string
  notContains: string
  startsWith: string
  notStartsWith: string
  endsWith: string
  notEndsWith: string
  is: string
  isNot: string
  equals: string
  notEquals: string
  greaterThan: string
  lessThan: string
  greaterThanOrEqual: string
  lessThanOrEqual: string
  before: string
  after: string
  between: string
  isTrue: string
  isFalse: string
  isAnyOf: string
  isNoneOf: string
}

export interface PowerSearchMessages {
  label: string
  placeholder: string
  clear: string
  /** 全部清除后念出的话：没有只读条件留下时。 */
  allFiltersRemoved: string
  /** 全部清除后念出的话：还有只读条件留下时。 */
  editableFiltersRemoved: string
  results: string
  empty: string
  removeFilter: (label: string) => string
  resultCount: (count: number) => string
  itemsCount: (count: number) => string
  entitiesCount: (count: number) => string
  filtersCount: (count: number) => string
  more: (count: number) => string
  dateRange: string
  /** 筛选标签的文字怎么拼：语言可以调换两部分的顺序和标点。 */
  token: {
    /** 字段和运算符，例如「Status: is」。 */
    fieldOperator: (field: string, operator: string) => string
    /** 「字段: 运算符」和值，例如「Status: is Open」。 */
    labelValue: (label: string, value: string) => string
  }
  operators: PowerSearchOperatorMessages
  /** 只打值、不带字段名时的联想行：语言可以调换各部分的顺序。 */
  valueOnlyMatch: {
    /** 在文字字段里搜打的文字，例如「Title contains "partner"」。 */
    text: (field: string, operator: string, value: string) => string
    /** 匹配打的文字的一个值，例如「Genre is Fiction」。 */
    value: (field: string, operator: string, value: string) => string
    /** 字段还有更多匹配时最后一行，选它打开这个字段的值编辑器，例如「More Owner matching 'jane'」。 */
    more: (field: string, text: string) => string
  }
  editor: {
    field: string
    operator: string
    addFilter: string
    removeFilter: string
    group: string
    /** 组内 AND / OR 切换按钮的无障碍名。 */
    groupOperator: string
    delete: string
    cancel: string
    apply: string
    editing: string
  }
  value: {
    value: string
    values: string
    time: string
    date: string
    relativeDate: string
    startDate: string
    endDate: string
    entities: string
    searchPlaceholder: string
    enterValuePlaceholder: string
    addValuesPlaceholder: string
    enterNumberPlaceholder: string
    selectPlaceholder: string
    selectValuesPlaceholder: string
  }
}

const operatorsEn: PowerSearchOperatorMessages = {
  contains: 'contains',
  notContains: 'does not contain',
  startsWith: 'starts with',
  notStartsWith: 'does not start with',
  endsWith: 'ends with',
  notEndsWith: 'does not end with',
  is: 'is',
  isNot: 'is not',
  equals: 'is',
  notEquals: 'is not',
  greaterThan: 'is greater than',
  lessThan: 'is less than',
  greaterThanOrEqual: 'is greater than or equal to',
  lessThanOrEqual: 'is less than or equal to',
  before: 'is before',
  after: 'is after',
  between: 'is between',
  isTrue: 'is true',
  isFalse: 'is false',
  isAnyOf: 'is any of',
  isNoneOf: 'is none of',
}

const operatorsZh: PowerSearchOperatorMessages = {
  contains: '包含',
  notContains: '不包含',
  startsWith: '开头是',
  notStartsWith: '开头不是',
  endsWith: '结尾是',
  notEndsWith: '结尾不是',
  is: '是',
  isNot: '不是',
  equals: '等于',
  notEquals: '不等于',
  greaterThan: '大于',
  lessThan: '小于',
  greaterThanOrEqual: '大于或等于',
  lessThanOrEqual: '小于或等于',
  before: '早于',
  after: '晚于',
  between: '介于',
  isTrue: '为真',
  isFalse: '为假',
  isAnyOf: '是其中任一',
  isNoneOf: '不是其中任何一个',
}

export const powerSearchMessages: Record<AstryxLocale, PowerSearchMessages> = {
  'en': {
    label: 'Search',
    placeholder: 'Search…',
    clear: 'Clear all',
    allFiltersRemoved: 'All filters removed',
    editableFiltersRemoved: 'Editable filters removed',
    results: 'Search results',
    empty: 'No results',
    removeFilter: label => `Remove ${label}`,
    resultCount: count => `${formatCount(count, 'en')} ${englishPlural(count, 'result', 'results')}`,
    itemsCount: count => `${formatCount(count, 'en')} ${englishPlural(count, 'item', 'items')}`,
    entitiesCount: count => `${formatCount(count, 'en')} ${englishPlural(count, 'entity', 'entities')}`,
    filtersCount: count => `${formatCount(count, 'en')} ${englishPlural(count, 'filter', 'filters')}`,
    more: count => `${formatCount(count, 'en')} more`,
    dateRange: 'date range',
    token: {
      fieldOperator: (field, operator) => `${field}: ${operator}`,
      labelValue: (label, value) => `${label} ${value}`,
    },
    operators: operatorsEn,
    valueOnlyMatch: {
      text: (field, operator, value) => `${field} ${operator} "${value}"`,
      value: (field, operator, value) => `${field} ${operator} ${value}`,
      more: (field, text) => `More ${field} matching '${text}'`,
    },
    editor: {
      field: 'Field',
      operator: 'Operator',
      addFilter: '+ Add filter',
      removeFilter: 'Remove filter',
      group: 'Group',
      groupOperator: 'Group operator',
      delete: 'Delete',
      cancel: 'Cancel',
      apply: 'Apply',
      editing: 'Edit filter',
    },
    value: {
      value: 'Value',
      values: 'Values',
      time: 'Time',
      date: 'Date',
      relativeDate: 'Relative date',
      startDate: 'Start date',
      endDate: 'End date',
      entities: 'Entities',
      searchPlaceholder: 'Search…',
      enterValuePlaceholder: 'Enter value…',
      addValuesPlaceholder: 'Add values…',
      enterNumberPlaceholder: 'Enter number…',
      selectPlaceholder: 'Select…',
      selectValuesPlaceholder: 'Select values…',
    },
  },
  'zh-CN': {
    label: '搜索',
    placeholder: '搜索……',
    clear: '全部清除',
    allFiltersRemoved: '已移除全部筛选条件',
    editableFiltersRemoved: '已移除可编辑的筛选条件',
    results: '搜索结果',
    empty: '没有结果',
    removeFilter: label => `移除${label}`,
    resultCount: count => `${formatCount(count, 'zh-CN')} 个结果`,
    itemsCount: count => `${formatCount(count, 'zh-CN')} 个项目`,
    entitiesCount: count => `${formatCount(count, 'zh-CN')} 个实体`,
    filtersCount: count => `${formatCount(count, 'zh-CN')} 个筛选条件`,
    more: count => `另外 ${formatCount(count, 'zh-CN')} 个`,
    dateRange: '日期范围',
    token: {
      fieldOperator: (field, operator) => `${field}: ${operator}`,
      labelValue: (label, value) => `${label} ${value}`,
    },
    operators: operatorsZh,
    valueOnlyMatch: {
      text: (field, operator, value) => `${field} ${operator}“${value}”`,
      value: (field, operator, value) => `${field} ${operator} ${value}`,
      more: (field, text) => `更多匹配“${text}”的${field}`,
    },
    editor: {
      field: '字段',
      operator: '运算符',
      addFilter: '＋ 添加筛选条件',
      removeFilter: '移除筛选条件',
      group: '分组',
      groupOperator: '组内条件关系',
      delete: '删除',
      cancel: '取消',
      apply: '应用',
      editing: '编辑筛选条件',
    },
    value: {
      value: '值',
      values: '值',
      time: '时间',
      date: '日期',
      relativeDate: '相对日期',
      startDate: '开始日期',
      endDate: '结束日期',
      entities: '实体',
      searchPlaceholder: '搜索……',
      enterValuePlaceholder: '输入值……',
      addValuesPlaceholder: '添加值……',
      enterNumberPlaceholder: '输入数字……',
      selectPlaceholder: '选择……',
      selectValuesPlaceholder: '选择值……',
    },
  },
}
