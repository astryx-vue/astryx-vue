import type { ComputedRef, Ref } from 'vue'
import { defineLayerScopedKey } from '../layer/scopedProvide.js'

/** SelectableCard 提供给自定义指示器状态订阅组件的元素引用。 */
export interface SelectableCardParts {
  readonly cardRef: Readonly<Ref<HTMLElement | null>>
  readonly inputRef: Readonly<Ref<HTMLElement | null>>
  /** 所在卡片组的根元素；独立卡片为 null。 */
  readonly groupRef: Readonly<Ref<HTMLElement | null>> | ComputedRef<HTMLElement | null>
}

/** 内部上下文：仅在渲染 `#indicator` / `renderIndicator` 时读取，未使用的卡片零开销。 */
export const selectableCardPartsKey = defineLayerScopedKey<SelectableCardParts | null>(
  'SelectableCardParts',
  null,
)
