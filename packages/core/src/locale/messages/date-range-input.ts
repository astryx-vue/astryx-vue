import type { AstryxLocale } from '../types.js'
import { clearLabel } from './shared.js'

export interface DateRangeInputMessages {
  placeholder: string
  dialogLabel: string
  clear: (label?: string) => string
  /** 弹层侧边那一列快捷区间（例如「最近 7 天」）的无障碍名。 */
  presetDateRanges: string
  /** 字段按钮上选中的范围：两端是已经格式化好的日期。 */
  rangeValue: (start: string, end: string) => string
  /** 字段按钮的无障碍名：字段标签加选中的范围，没选时加占位文字。 */
  triggerLabel: (label: string, value: string) => string
  /** 触屏底部面板最下面那个通栏主按钮：把选好的起止日期写回字段并收起面板。 */
  apply: string
}

export const dateRangeInputMessages: Record<AstryxLocale, DateRangeInputMessages> = {
  'en': {
    placeholder: 'Select date range',
    dialogLabel: 'Choose date range',
    clear: label => clearLabel(label, 'Clear', 'Clear '),
    presetDateRanges: 'Preset date ranges',
    rangeValue: (start, end) => `${start} – ${end}`,
    triggerLabel: (label, value) => `${label}: ${value}`,
    apply: 'Apply',
  },
  'zh-CN': {
    placeholder: '选择日期范围',
    dialogLabel: '选择日期范围',
    clear: label => clearLabel(label, '清除', '清除'),
    presetDateRanges: '快捷日期范围',
    rangeValue: (start, end) => `${start} – ${end}`,
    triggerLabel: (label, value) => `${label}：${value}`,
    apply: '应用',
  },
}
