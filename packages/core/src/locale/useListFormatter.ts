import type { ComputedRef } from 'vue'
import { computed } from 'vue'
import { useAstryxLocale } from './context.js'

/**
 * 按当前语言把几段文字连成一个并列列表（英文是 `a, b, c`）。
 * 用 narrow 的并列格式：它在每种内置语言里都会用分隔符隔开各段，整句话也不会连在一起
 * （单位列表在 zh-CN 里没有分隔符，在 ja-JP 里只有空格）。
 * 没有 provider 时按英文连。
 */
export function useListFormatter(): ComputedRef<(items: readonly string[]) => string> {
  const locale = useAstryxLocale()
  return computed(() => {
    const format = new Intl.ListFormat(locale.value, { type: 'conjunction', style: 'narrow' })
    return (items: readonly string[]) => format.format(items)
  })
}

/** 列表里的一段：一项，或者语言自己加的分隔文字。 */
export interface ListPart {
  readonly type: 'element' | 'literal'
  readonly value: string
}

/**
 * 和 `useListFormatter` 同样的列表，拆成按顺序排的各项和分隔文字，调用方可以单独标注每一项
 * （比如给它隔离方向），同时保留这门语言的分隔符和顺序。
 */
export function useListPartsFormatter(): ComputedRef<(items: readonly string[]) => readonly ListPart[]> {
  const locale = useAstryxLocale()
  return computed(() => {
    const format = new Intl.ListFormat(locale.value, { type: 'conjunction', style: 'narrow' })
    return (items: readonly string[]) => format.formatToParts(items)
  })
}
