import type { InjectionKey } from 'vue'
import { inject, provide } from 'vue'

/**
 * 打开时的查询（上游 OpeningQueryContext）：组件库内部的拥有者（PowerSearch）在用户打的文字上打开值编辑器时提供，
 * BaseTypeahead、Typeahead 和 Tokenizer 挂载时读一次。没有对外的 prop、句柄方法或导出。
 */
const openingQueryKey: InjectionKey<() => string | null> = Symbol('astryx-opening-query')

/** 给子树提供打开时的查询。读的组件只在挂载时读一次，之后的变化等下次挂载。 */
export function provideOpeningQuery(read: () => string | null): void {
  provide(openingQueryKey, read)
}

/** 读外面提供的打开时的查询，没有就是 null。 */
export function injectOpeningQuery(): string | null {
  return inject(openingQueryKey, null)?.() ?? null
}

/**
 * 输入框挂载时拿着的文字：读一次，挂载时已经有选中值的字段（Typeahead 的值 Token）不读。
 * 读完给自己的子树（比如菜单里的字段）提供 null：这段文字只属于这个字段。
 */
export function useOpeningQuery(hasValue: boolean): string | null {
  const text = hasValue ? null : injectOpeningQuery()
  provideOpeningQuery(() => null)
  return text === '' ? null : text
}

/** 打开时的查询放进输入框后，插入点放到末尾，和打完字一样。 */
export function placeCaretAtEnd(input: HTMLInputElement | null | undefined, text: string | null): void {
  if (input != null && text != null)
    input.setSelectionRange(text.length, text.length)
}
