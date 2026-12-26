import type { SizeValue } from '../Layout/size.js'

export type TooltipPlacement = 'above' | 'below' | 'start' | 'end'
export type TooltipAlignment = 'start' | 'center' | 'end'
export type TooltipFocusTrigger = 'auto' | 'always' | 'never'
export type TooltipTouchTrigger = 'auto' | 'tap' | 'none'
export type TooltipClickTrigger = 'none' | 'toggle'

export interface TooltipProps {
  /** 提示内容。需要富文本时使用 `content` 插槽。 */
  content?: string
  /** 气泡相对触发元素的位置。空间不足时自动翻转。 */
  placement?: TooltipPlacement
  /** 沿位置方向的对齐方式。 */
  alignment?: TooltipAlignment
  /** 悬停或聚焦后，显示前的等待时间（毫秒）。 */
  delay?: number
  /** 鼠标或焦点离开后，隐藏前的等待时间（毫秒）。0 时使用 100 毫秒。 */
  hideDelay?: number
  /**
   * 何时监听聚焦：
   * - `auto`：焦点落在触发元素自己身上，或落在里面而触发元素此刻可聚焦时
   * - `always`：里面任何焦点都算
   * - `never`：从不监听
   */
  focusTrigger?: TooltipFocusTrigger
  /**
   * 触摸设备上点击触发元素时的行为：
   * - `auto`：点击打开，但按钮、链接和表单控件自己的点击不触发
   * - `tap`：点击总是切换显示
   * - `none`：触摸不打开
   */
  touchTrigger?: TooltipTouchTrigger
  /** 为 false 时禁用悬停与聚焦触发。 */
  isEnabled?: boolean
  /** 是否在纯文字触发元素上显示虚线下划线。 */
  hasHoverIndication?: 'auto' | boolean
  /** 受控显示状态。未提供时由悬停与聚焦控制；为 false 时本该打开的焦点只发出 `openChange(true)`，不显示。 */
  isOpen?: boolean
  /** 挂载时是否默认显示。 */
  isDefaultOpen?: boolean
  /**
   * 为 true 时不再包一层 span，默认插槽的根元素自己当触发器。
   * 标题和段落不能放进 span。
   * @default false
   */
  anchorsOnSelf?: boolean
  /**
   * 外部元素当触发器。传了它就不再包一层 span，可以不放默认插槽，
   * 悬停、聚焦和 `aria-describedby` 都挂到这个元素上。
   */
  anchor?: HTMLElement | null
  /**
   * 气泡的最大宽度（含内边距），超过后文字换行。
   * 数字按像素计；字符串须是无正负号、无指数的正长度（如 `'24rem'`、`'50vw'`）。
   * 其他值（非正/非有限数、百分比、关键字、`calc()`/`var()`、无单位字符串或浏览器不认识的单位）回退到 `'300px'`。
   * @default 300
   */
  maxWidth?: SizeValue
}
