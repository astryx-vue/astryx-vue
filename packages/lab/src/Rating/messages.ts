import type { AstryxLocale } from '@astryx-vue/core'
import type { ComputedRef } from 'vue'
import { useComponentMessages } from '@astryx-vue/core'

/** Rating 的内置文案，命名空间与 `packages/core/src/locale/upstream/lab.ts` 的 `@astryx.rating.*` 对齐。 */
export interface RatingMessages {
  /** 单颗星或小数只读评分的读屏名称，如 `"3 of 5 stars"`。 */
  starLabel: (value: number, max: number) => string
  /** 只读评分的完整读屏名称，组合分组名称与本地化评分文本。 */
  readOnlyLabel: (label: string, rating: string) => string
}

const enNumber = new Intl.NumberFormat('en')
const zhNumber = new Intl.NumberFormat('zh-CN')

export const ratingMessages: Record<AstryxLocale, RatingMessages> = {
  'en': {
    starLabel: (value, max) => `${enNumber.format(value)} of ${enNumber.format(max)} ${max === 1 ? 'star' : 'stars'}`,
    readOnlyLabel: (label, rating) => `${label}: ${rating}`,
  },
  'zh-CN': {
    starLabel: (value, max) => `${zhNumber.format(value)} 星，共 ${zhNumber.format(max)} 颗星`,
    readOnlyLabel: (label, rating) => `${label}：${rating}`,
  },
}

/**
 * 通过 `useComponentMessages` 读取 `rating` 命名空间文案，避免 `useTranslator()` 把全量组件文案打进应用包。
 * 无 provider 时使用英文；`provideAstryxLocale('zh-CN')` 或自定义 `InternationalizationProvider` 目录均自动生效。
 */
export function useRatingMessages(): ComputedRef<{ rating: RatingMessages }> {
  return useComponentMessages({ rating: ratingMessages })
}
