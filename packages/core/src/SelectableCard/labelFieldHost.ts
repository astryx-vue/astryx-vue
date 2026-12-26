import type { ComputedRef, PropType, Ref } from 'vue'
import { defineComponent, provide } from 'vue'
import { defineLayerScopedKey } from '../layer/scopedProvide.js'

/** 宿主 SelectableCard 注入给 labelField 内嵌 TextInput / TextArea 的状态与动作。 */
export interface LabelFieldHost {
  /** 卡片的 `label`：同时作为输入框的可访问名称与占位符。 */
  readonly label: ComputedRef<string>
  /** 隐藏文本副本的 id，供卡片控件 `aria-describedby` 引用（密码字段为空）。 */
  readonly textId: string
  /** 卡片自身 radio/checkbox 的 id；调用方传 `aria-labelledby` 时拼在它后面。 */
  readonly controlId: string
  /** 卡片禁用时内嵌输入框同步禁用。 */
  readonly isDisabled: ComputedRef<boolean>
  /** 仅在卡片选中时留在 Tab 序内（未选中时 `tabindex="-1"`）。 */
  readonly isPicked: ComputedRef<boolean>
  /** 聚焦或键入内嵌输入框时自动选中卡片。 */
  readonly pick: () => void
  /** 卡片自身的 radio/checkbox 元素引用。 */
  readonly controlRef: Readonly<Ref<HTMLElement | null>>
}

export const labelFieldHostKey = defineLayerScopedKey<LabelFieldHost | null>('astryx-label-field-host', null)

/** 仅在 `labelField` 子树内提供 `labelFieldHostKey`，不污染卡片默认插槽。 */
export const LabelFieldHostProvider = defineComponent({
  name: 'AstryxLabelFieldHostProvider',
  props: {
    host: {
      type: Object as PropType<LabelFieldHost>,
      required: true,
    },
  },
  setup(props, { slots }) {
    provide(labelFieldHostKey, props.host)
    return () => slots.default?.()
  },
})

/**
 * 卡片 `labelField` 内的方向上键处理：光标位于最开头（含 `type="email"` 无选区但为空）时，
 * 焦点返回卡片自身控件。返回 `true` 表示事件已被消费。
 */
export function handleLabelFieldArrowUp(host: LabelFieldHost, event: KeyboardEvent): boolean {
  if (event.key !== 'ArrowUp')
    return false
  const target = event.currentTarget
  if (!(target instanceof HTMLInputElement || target instanceof HTMLTextAreaElement))
    return false
  if (target.selectionEnd ?? target.value)
    return false
  event.preventDefault()
  host.controlRef.value?.focus()
  return true
}

/** 构造 `labelField` 内嵌控件的 `aria-labelledby`，将调用方 id 接在卡片控件 id 之后。 */
export function labelFieldLabelledBy(host: LabelFieldHost, callerLabelledBy: unknown): string | undefined {
  if (typeof callerLabelledBy !== 'string' || callerLabelledBy.trim() === '')
    return undefined
  return `${host.controlId} ${callerLabelledBy}`
}
