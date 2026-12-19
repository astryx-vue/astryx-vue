/** `useTooltip` 的选项和返回值。 */
import type { ComputedRef, CSSProperties, MaybeRefOrGetter, Ref } from 'vue'
import type { LayerPlacement } from '../layer/position.js'
import type { SizeValue } from '../Layout/size.js'
import type { TooltipAlignment, TooltipFocusTrigger, TooltipPlacement, TooltipTouchTrigger } from './types.js'

export interface UseTooltipOptions {
  /**
   * 相对触发元素的方位。
   * @default 'above'
   */
  placement?: MaybeRefOrGetter<TooltipPlacement>
  /**
   * 沿方位轴的对齐方式。
   * @default 'center'
   */
  alignment?: MaybeRefOrGetter<TooltipAlignment>
  /**
   * 悬停多久才显示，单位毫秒。
   * @default 200
   */
  delay?: MaybeRefOrGetter<number>
  /**
   * 指针或焦点离开后多久隐藏，单位毫秒。0 表示走内部默认的 100 毫秒桥接时间。
   * @default 0
   */
  hideDelay?: MaybeRefOrGetter<number>
  /**
   * 焦点是否打开气泡，焦点到达时判断：`auto` 在焦点落到触发器自己身上，或落在里面而触发器此刻可聚焦时打开，
   * `always` 里面任何焦点都打开，`never` 从不。
   * @default 'auto'
   */
  focusTrigger?: MaybeRefOrGetter<TooltipFocusTrigger>
  /**
   * 触摸轻点的行为。`auto` 在触发器自己有动作时不打开，`tap` 总是打开，`none` 从不打开。
   * @default 'auto'
   */
  touchTrigger?: MaybeRefOrGetter<TooltipTouchTrigger>
  /**
   * 是否启用悬停与焦点触发。
   * @default true
   */
  isEnabled?: MaybeRefOrGetter<boolean>
  /**
   * 受控的打开状态。true 强制显示，false 强制隐藏（本该打开的焦点只调用 `onShow`），undefined 交给悬停/焦点管理。
   */
  isOpen?: MaybeRefOrGetter<boolean | undefined>
  /**
   * 挂载时是否显示。
   * @default false
   */
  isDefaultOpen?: boolean
  /**
   * 气泡的最大宽度（含内边距），超过后文字换行。
   * 数字按像素计；字符串须是无正负号、无指数的正长度（如 `'24rem'`、`'50vw'`）。
   * 其他值回退到 `'300px'`。
   * @default 300
   */
  maxWidth?: MaybeRefOrGetter<SizeValue | undefined>
  /** 气泡显示后调用。 */
  onShow?: () => void
  /** 气泡隐藏后调用。 */
  onHide?: () => void
}

export interface UseTooltipReturn {
  /** 气泡当前是否显示。受控时以 `isOpen` 为准。 */
  isOpen: ComputedRef<boolean>
  /** 触发器元素。绑到触发元素上，hook 会自动挂事件和 aria 关系。 */
  triggerRef: Ref<HTMLElement | null>
  /** 气泡内容容器。 */
  contentRef: Ref<HTMLElement | null>
  /** 气泡的唯一 ID。 */
  id: string
  /** 锚点的 CSS 标识，用于高级定位场景。 */
  anchorId: string
  /** 要拼进触发器 `aria-describedby` 的 ID。hook 已经自动写好，手写 ARIA 时用得上。 */
  describedBy: string
  /** 气泡的内联定位样式与解析后的 `maxWidth`。 */
  contentStyle: ComputedRef<CSSProperties>
  /** 实际生效的方位（空间不够时会翻转）。 */
  resolvedPlacement: ComputedRef<LayerPlacement>
  /** 直接摊到气泡元素上的属性：ID、`role="tooltip"`，以及保持显示的指针事件。 */
  contentProps: ComputedRef<Record<string, unknown>>
  /**
   * 立刻打开气泡并一直保持，直到 `hide()`、Escape、点到外面、滚动外面，或焦点离开触发器和气泡。
   * 文字会被读屏播报一次。受控的 `isOpen` 下只调用 `onShow`，不改 `isOpen`。`isEnabled` 为 false 时什么都不做。
   *
   * 用 `show()` 和 `hide()` 做开关式触发器：自己的按钮调用它们，把 `aria-describedby`、
   * `aria-controls` 设为 `describedBy`，`aria-expanded` 在显示时为 true，并保留自己的无障碍名称。
   */
  show: () => void
  /** 立刻关闭气泡并结束保持。受控的 `isOpen` 下只调用 `onHide`，不改 `isOpen`。 */
  hide: () => void
}
