import type { InjectionKey, VNode } from 'vue'
import { Comment, defineComponent, Fragment, h, inject, Text } from 'vue'
import { cutTextDirection } from '../utils/textDirection.js'

/** 手写行列的表格把自己的 `textOverflow` 交给表头单元格。 */
export const TABLE_TEXT_OVERFLOW_KEY: InjectionKey<() => string> = Symbol('astryx-table-text-overflow')

/** 插槽内容全是纯文字时返回这段文字，否则返回 null。 */
function plainSlotText(nodes: readonly VNode[]): string | null {
  let text = ''
  for (const node of nodes) {
    if (node.type === Comment)
      continue
    if (node.type === Fragment && Array.isArray(node.children)) {
      const inner = plainSlotText(node.children as VNode[])
      if (inner == null)
        return null
      text += inner
      continue
    }
    if (node.type !== Text || typeof node.children !== 'string')
      return null
    text += node.children
  }
  return text === '' ? null : text
}

/**
 * 截短的纯文字表头标题放进自己的盒子里截，盒子带着文字的方向（cutTextDirection），
 * 省略号截在结尾。不截短、不是纯文字或两种文字混排的标题原样渲染。
 */
export const CutHeading = defineComponent({
  name: 'AstryxTableCutHeading',
  setup(_, { slots }) {
    const textOverflow = inject(TABLE_TEXT_OVERFLOW_KEY, () => 'wrap')
    return () => {
      const nodes = slots.default?.() ?? []
      if (textOverflow() !== 'truncate')
        return nodes
      const text = plainSlotText(nodes)
      const dir = text == null ? undefined : cutTextDirection(text.trim())
      return dir == null ? nodes : h('span', { class: 'astryx-table__cut-heading', dir }, nodes)
    }
  },
})
