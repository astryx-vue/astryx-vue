import type { ComputedRef, MaybeRefOrGetter, Ref } from 'vue'
import type { CollapsibleGroupContextValue } from './context.js'
import { computed, getCurrentInstance, shallowRef, toValue, useId } from 'vue'
import { readLayerScoped } from '../layer/scopedProvide.js'
import { collapsibleGroupKey } from './context.js'

/**
 * 受控模式与默认值。传了这个对象，展开状态就不再是「自己管自己」，
 * 而是先读 `isOpen`，读不到才用 `defaultIsOpen`。
 */
export interface CollapsibleConfig {
  /**
   * 受控的展开状态，通常传 `v-model:isOpen` 的 model ref。
   * 留空表示不受控，状态由 hook 自己保存。
   */
  isOpen?: Ref<boolean | undefined>
  /**
   * 不受控时初始是否展开。
   * @default true
   */
  defaultIsOpen?: MaybeRefOrGetter<boolean>
  /**
   * 状态要变化时调用，参数是目标状态。
   * 受控时它是「请求」，不受控时它是「通知」。
   */
  onOpenChange?: (isOpen: boolean) => void
}

export interface UseCollapsibleOptions {
  /**
   * 是否启用折叠能力。
   * - `true`：自己管状态，初始展开。
   * - `false`：关闭折叠，区域始终显示：`isOpen` 恒为 true，`toggle` 不做任何事。
   * - 传配置对象：做受控，或自定义默认值。
   * @default true
   */
  isCollapsible?: MaybeRefOrGetter<boolean | CollapsibleConfig | undefined>
  /**
   * 在 `CollapsibleGroup` 里的唯一标识。有明确值且位于组内时，展开状态由组统一管理。
   */
  value?: MaybeRefOrGetter<string | undefined>
  /**
   * 组上下文。一般不用传，默认从最近的 `CollapsibleGroup` 注入。
   */
  group?: CollapsibleGroupContextValue | null
}

/**
 * 放在页面别处、负责开合的按钮要绑的属性。折叠能力关闭时只剩
 * `aria-controls`：按钮不报告开合状态，也不响应点击。
 */
export interface CollapsibleTriggerProps {
  /** 切换展开状态。折叠能力关闭时没有。 */
  'onClick'?: () => void
  /** 区域是否展开。折叠能力关闭时没有。 */
  'aria-expanded'?: boolean
  /** 区域的 id，与 `regionProps.id` 相同。 */
  'aria-controls': string
}

/** 被按钮开合的那块区域要绑的属性。 */
export interface CollapsibleRegionProps {
  /** 按钮的 `aria-controls` 指向的 id。 */
  readonly id: string
}

export interface UseCollapsibleReturn {
  /** 折叠能力是否生效。`isCollapsible` 为 false 时是 false。 */
  isEnabled: ComputedRef<boolean>
  /** 内容当前是否展开。 */
  isOpen: ComputedRef<boolean>
  /** 切换展开状态：组内交给组，否则写受控 ref 或内部状态。 */
  toggle: () => void
  /**
   * 直接设定展开状态，适合区域自带关闭控件、只报告 `false` 的情况，
   * 比如 `Drawer` 的 `update:isOpen`。规则与 `toggle` 相同。
   */
  setIsOpen: (next: boolean) => void
  /**
   * 用 `v-bind` 绑到页面别处的按钮上，按钮就会报告区域是否展开、并指向它，
   * 点击时切换开合。
   */
  triggerProps: ComputedRef<CollapsibleTriggerProps>
  /**
   * 用 `v-bind` 绑到按钮开合的元素上。hook 不负责隐藏，由这个元素自己决定怎样隐藏。
   */
  regionProps: CollapsibleRegionProps
}

/**
 * 不在组件 setup 里调用时（没有 `useId` 可用）的 id 序号。它是模块级计数，
 * 服务端渲染多个请求时与客户端对不上，所以需要稳定 id 时请在 setup 里调用。
 */
let detachedId = 0

function resolveConfig(value: boolean | CollapsibleConfig | undefined): CollapsibleConfig | null {
  if (value === false)
    return null
  if (value === true || value === undefined)
    return { defaultIsOpen: true }
  return value
}

/**
 * 对应原版 Astryx 的 `hooks/useCollapsible`：折叠面板的状态机。
 * 支持三种模式——组管理（在 `CollapsibleGroup` 里带 `value`）、受控（`isOpen`）、不受控。
 * `Collapsible` 组件内部也用它，所以自定义折叠 UI 和组件本身的行为一致。
 * 请在组件 `setup` 里调用：区域 id 由 `useId()` 生成，服务端渲染与客户端一致。
 *
 * ```ts
 * const { isOpen, toggle } = useCollapsible({ isCollapsible: true })
 *
 * // 页面别处的按钮开合一块区域：
 * const details = useCollapsible({ isCollapsible: { defaultIsOpen: false } })
 * // <Button v-bind="details.triggerProps.value" label="详情" />
 * // <div v-bind="details.regionProps" :hidden="!details.isOpen.value">…</div>
 * ```
 */
export function useCollapsible(options: UseCollapsibleOptions = {}): UseCollapsibleReturn {
  const config = computed(() => resolveConfig(toValue(options.isCollapsible)))
  const isEnabled = computed(() => config.value != null)

  // 只有在组件 setup 里才读注入值，避免在普通函数里调用 inject() 报警告。
  const group = options.group !== undefined
    ? options.group
    : (getCurrentInstance() ? readLayerScoped(collapsibleGroupKey) : null)

  const initialIsOpen = toValue(config.value?.defaultIsOpen) ?? true
  const localIsOpen = shallowRef(initialIsOpen)

  function groupKey(): string | null {
    const key = toValue(options.value)
    return key != null && key !== '' ? key : null
  }

  const isOpen = computed(() => {
    // 不能折叠的区域始终显示。
    if (!isEnabled.value)
      return true
    const key = groupKey()
    if (group != null && key != null)
      return group.isOpen(key)
    return config.value?.isOpen?.value ?? localIsOpen.value
  })

  function setIsOpen(next: boolean): void {
    if (!isEnabled.value)
      return

    const key = groupKey()
    if (group != null && key != null) {
      if (next !== isOpen.value)
        group.toggle(key)
      return
    }

    localIsOpen.value = next
    const controlled = config.value?.isOpen
    if (controlled != null)
      controlled.value = next
    config.value?.onOpenChange?.(next)
  }

  function toggle(): void {
    setIsOpen(!isOpen.value)
  }

  // id 在 hook 的整个生命周期内不变，区域没渲染时 `aria-controls` 也指向同一个 id。
  const regionProps: CollapsibleRegionProps = Object.freeze({
    id: `astryx-collapsible-${getCurrentInstance() ? useId() : `${++detachedId}`}`,
  })
  const triggerProps = computed<CollapsibleTriggerProps>(() =>
    isEnabled.value
      ? { 'onClick': toggle, 'aria-expanded': isOpen.value, 'aria-controls': regionProps.id }
      : { 'aria-controls': regionProps.id },
  )

  return { isEnabled, isOpen, toggle, setIsOpen, triggerProps, regionProps }
}
