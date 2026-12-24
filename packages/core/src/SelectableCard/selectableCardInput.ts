import type { ComputedRef, Ref } from 'vue'
import { defineLayerScopedKey } from '../layer/scopedProvide.js'

/** 卡片组交给每张带 `value` 的成员卡片的东西：输入、选中状态和默认禁用。 */
export interface SelectableCardInput {
  /** `radio` 让每张成员卡片成为单选集合里的一项：只会选中，不会自己取消。 */
  readonly inputType: 'checkbox' | 'radio'
  /** 成员卡片输入的 `name`。同名的单选框组成一个原生分组。 */
  readonly inputName: string
  /** 选中的单选卡片提交自己的值时用的名字。 */
  readonly submitName: string
  /** 禁用所有成员。成员卡片也可以自己禁用。 */
  readonly isDisabled: boolean
  /** 勾选着的单选成员再次被激活时清空选择。 */
  readonly isClearable: boolean
  /** 卡片组根元素引用，供自定义指示器按 DOM 顺序计算 index。 */
  readonly rootRef?: Readonly<Ref<HTMLElement | null>>
  readonly isSelected: (value: string) => boolean
  readonly onMemberChange: (value: string, isSelected: boolean) => void
}

/**
 * SelectableCardGroup 提供给成员卡片，不是公开 API。没有提供者时，带 `value` 的卡片不属于任何组。
 * 成员关系止于浮层边界：组里打开的浮层中的卡片不是组的成员。
 */
export const selectableCardInputKey = defineLayerScopedKey<ComputedRef<SelectableCardInput> | null>(
  'SelectableCardInput',
  null,
)
