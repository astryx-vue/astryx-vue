import type { AstryxLocale } from '../types.js'
import { englishPlural, formatCount } from './shared.js'

/** lab 的星级评分（Rating）：每颗星和只读态的读屏名称。字段名对应 `@astryx.rating.*` 的最后一段。 */
export interface RatingMessages {
  /** 单颗星或小数只读评分的读屏名称，比如「3 of 5 stars」。 */
  starLabel: (value: number, max: number) => string
  /** 只读评分的完整读屏名称，组合分组名称和本地化评分文本。 */
  readOnlyLabel: (label: string, rating: string) => string
}

export const ratingMessages: Record<AstryxLocale, RatingMessages> = {
  'en': {
    starLabel: (value, max) => `${formatCount(value, 'en')} of ${formatCount(max, 'en')} ${englishPlural(max, 'star', 'stars')}`,
    readOnlyLabel: (label, rating) => `${label}: ${rating}`,
  },
  'zh-CN': {
    starLabel: (value, max) => `${formatCount(value, 'zh-CN')} 星，共 ${formatCount(max, 'zh-CN')} 颗星`,
    readOnlyLabel: (label, rating) => `${label}：${rating}`,
  },
}
