/**
 * 按 `locale` 把几段文字连成一个并列列表（英文是 `a, b, c`）。
 * 用 narrow 的并列格式：它在每种内置语言里都会用分隔符隔开各段，整句话也不会连在一起
 * （单位列表在 zh-CN 里没有分隔符，在 ja-JP 里只有空格）。
 * 不依赖 Vue，`useListFormatter` 把它绑到当前语言上；服务端也能用的格式化函数直接调用它。
 */
export function createListFormatter(locale: string): (items: readonly string[]) => string {
  const format = new Intl.ListFormat(locale, { type: 'conjunction', style: 'narrow' })
  return items => format.format(items)
}
