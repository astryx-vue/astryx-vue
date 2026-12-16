import type { ComputedRef, ShallowRef } from 'vue'
import { computed, provide } from 'vue'
import { defineLayerScopedKey, readLayerScoped } from '../layer/scopedProvide.js'

export interface InputGroupContext {
  size: ComputedRef<'sm' | 'md' | 'lg'>
  disabled: ComputedRef<boolean>
  /** 组标签的 id。没有标签时为空。 */
  labelId: ComputedRef<string | undefined>
  /** 组的说明和状态文案 id，组内控件可以接进 aria-describedby。 */
  describedBy: ComputedRef<string | undefined>
  /** 组内输入框把自己的拒绝说明交给组的状态区显示。自己提供这个 context 时可以不给，字段照旧自己显示说明。 */
  memberRejections?: InputGroupMemberRejections
}

/** 组收着的一条组内输入框自己的拒绝。 */
export interface InputGroupMemberRejection {
  memberId: symbol
  message: string
}

/** 组内输入框的拒绝说明和组状态区之间的连接。 */
export interface InputGroupMemberRejections {
  /** 组有没有状态区（写了 `label`）。没有时字段照旧自己显示说明。 */
  isLinked: ComputedRef<boolean>
  /** 组收着的拒绝，按字段在文档里的先后排。 */
  held: ShallowRef<readonly InputGroupMemberRejection[]>
  /** 组状态区正在显示哪个字段的说明，没有时为 `null`。 */
  shownMemberId: ComputedRef<symbol | null>
  /** 组状态区显示的类型和说明；没有说明时为 `null`。它一变，状态区就会播报。 */
  statusKey: ComputedRef<string | null>
  /** 收下一个字段的拒绝，直到调用返回的函数。`position` 是字段所在位置的元素，用来排先后。 */
  hold: (memberId: symbol, position: Element, message: string) => () => void
}

export const INPUT_GROUP_KEY = defineLayerScopedKey<InputGroupContext | null>('InputGroup', null)

export function useInputGroupContext(): InputGroupContext | null {
  return readLayerScoped(INPUT_GROUP_KEY)
}

/**
 * 组内控件实际的禁用状态：自己禁用，或者所在的 InputGroup（含外层嵌套的组）禁用。
 * 组重新启用时，自己设了禁用的控件仍保持禁用。
 */
export function useInputGroupDisabled(ownDisabled: () => boolean | undefined): ComputedRef<boolean> {
  const group = useInputGroupContext()
  return computed(() => Boolean(ownDisabled()) || (group?.disabled.value ?? false))
}

/**
 * 里面的字段不把拒绝说明交给组，照旧自己显示。
 * 给 DateTimeInput 这种自己管状态的组合字段用：它在组里不算组的成员。
 */
export function provideInputGroupWithoutMemberRejections(): void {
  const group = useInputGroupContext()
  if (group?.memberRejections)
    provide(INPUT_GROUP_KEY, { ...group, memberRejections: undefined })
}
