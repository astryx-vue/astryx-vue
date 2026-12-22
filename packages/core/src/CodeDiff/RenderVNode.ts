/**
 * @file RenderVNode.ts
 * @output 渲染任意 VNodeChild 的轻量辅助组件（用于 endContent prop 与行批注）
 * @position CodeDiff 内部使用
 */

import type { VNodeChild } from 'vue'
import { defineComponent } from 'vue'

export default defineComponent({
  name: 'AstryxCodeDiffRenderVNode',
  props: {
    content: { required: true },
  },
  setup(props) {
    return () => props.content as VNodeChild
  },
})
