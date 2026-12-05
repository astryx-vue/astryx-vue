import type { Ref } from 'vue'
import { ref, watch } from 'vue'
import { useOpeningQuery } from '../Typeahead/openingQuery.js'

/**
 * Tokenizer 的打开时的查询：挂载时读一次。行内输入框拿着它等第一次打开，和 BaseTypeahead 一样；
 * 底部弹层第一次打开时搜它，不列出 bootstrap 清单（中途换了呈现也一样）。弹层打开之后行内不再拿着它。
 */
export function useTokenizerOpeningQuery(sheetOpen: Readonly<Ref<boolean>>): {
  openingQuery: string | null
  sheetOpeningQuery: Readonly<Ref<string | null>>
  /** 行内菜单建好之后接上：弹层打开时让它放下还拿着的文字。 */
  bindInline: (menu: { dropOpeningQuery: () => void }) => void
} {
  const openingQuery = useOpeningQuery(false)
  const sheetOpeningQuery = ref(openingQuery)
  let inline: { dropOpeningQuery: () => void } | null = null
  watch(sheetOpen, (open) => {
    if (!open || sheetOpeningQuery.value == null)
      return
    sheetOpeningQuery.value = null
    inline?.dropOpeningQuery()
  })
  return {
    openingQuery,
    sheetOpeningQuery,
    bindInline: (menu) => {
      inline = menu
    },
  }
}
