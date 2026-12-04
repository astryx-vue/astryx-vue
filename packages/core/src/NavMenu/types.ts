import type { NavLinkComponent } from '../NavItem/types.js'
import type { NavMenuFocusRequest, NavMenuSize } from './context.js'

export interface NavMenuProps {
  /** 菜单的无障碍名称。 */
  label?: string
  /** 菜单宽度档。 @default 'md' */
  size?: NavMenuSize
  /** 打开后把焦点放到第一项或最后一项。指针打开时保持 null。 */
  focusRequest?: NavMenuFocusRequest
}

export interface NavMenuEmits {
  close: []
}

export interface NavMenuItemProps {
  /** 菜单项文字。 */
  label: string
  /** 辅助说明，显示在文字下面。 */
  description?: string
  /** 有地址时渲染成链接。 */
  href?: string
  /** 链接根组件。 */
  as?: NavLinkComponent
  /** 图标 CSS class。 */
  iconClass?: string
  /** 禁用。 @default false */
  isDisabled?: boolean
  /** 选中后不关闭菜单。 @default false */
  keepOpen?: boolean
  /**
   * 放在 `role="menu"` 里时为菜单项。
   * 抽屉里的同一条内容改成普通链接，避免菜单项脱离菜单。
   * @default true
   */
  isMenuItem?: boolean
}

export interface NavMenuItemEmits {
  click: [event: MouseEvent]
}

export interface NavMenuItemSlots {
  icon?: () => unknown
  end?: () => unknown
}

export interface NavDisclosureProps {
  /** 弹出层的无障碍名称。菜单自己有名称时可以不传。 */
  label?: string
  placement?: 'above' | 'below' | 'start' | 'end'
  alignment?: 'start' | 'center' | 'end'
  /** 悬停一段时间后打开，离开后关闭。 @default false */
  hover?: boolean
  /** 悬停打开前的等待，毫秒。 @default 150 */
  showDelay?: number
  /** 指针离开后的关闭等待，毫秒。 @default 200 */
  hideDelay?: number
  /** 加在弹出层上的 class。 */
  panelClass?: string
  /**
   * 弹出层盖在触发区原位上，而不是出现在它旁边：左上角各外扩 8px，
   * 宽度至少比触发区宽 16px，直接出现、没有进场动画。
   * 适合弹出层第一行重复触发区内容的场景，例如导航标题的切换菜单。
   * 打开后忽略 `placement` 和 `alignment`。
   * @default false
   */
  overlap?: boolean
  /**
   * 盖在原位上的弹出层按自己的内边距加第一行的上外边距外扩，而不是固定 8px：
   * 主题改了间距或浏览器字号变大时，弹出层里的第一行仍和触发区重合。
   * @default false
   */
  measuresOverlapInset?: boolean
  /**
   * 触发区里不算触发区的部分（例如独立的链接、调用方放的末端内容）：
   * 点它不开关弹出层，悬停它不打开，指针从触发区移到它上面按离开处理。
   */
  isOutsideTrigger?: (target: Element) => boolean
}

export interface NavDisclosureSlots {
  trigger?: (props: { isOpen: boolean, panelId: string }) => unknown
  default?: (props: {
    close: () => void
    /** 悬停打开后不久的点击用来钉住菜单并把焦点交给第一项，返回 true；其余时候返回 false。 */
    confirmHoverOpen: () => boolean
    focusRequest: NavMenuFocusRequest
  }) => unknown
}

export interface NavHeadingMenuProps {
  /** 菜单的无障碍名称。标题没传时可以自己写。 */
  label?: string
  /** 菜单宽度档，也会传给每一项的内边距。 @default 'md' */
  size?: NavMenuSize
  /** 覆盖按档位算出的最小宽度。数字按像素。 */
  minWidth?: number | string
  /** 键盘打开后聚焦第一项或最后一项。 */
  focusRequest?: NavMenuFocusRequest
}

export interface NavHeadingMenuEmits {
  close: []
}

export interface NavHeadingMenuItemProps {
  /** 主文字。自定义内容用默认插槽，插槽优先。 */
  label?: string
  /** 主文字下面的辅助说明。 */
  description?: string
  /** 有地址时渲染成链接。 */
  href?: string
  /** 链接根组件。 */
  as?: NavLinkComponent
  /** 图标 CSS class。 */
  iconClass?: string
  /** 禁用后不响应点击，方向键和首字母查找也会跳过。 @default false */
  isDisabled?: boolean
}

export interface NavHeadingMenuItemEmits {
  click: [event: MouseEvent]
}

export interface NavHeadingMenuItemSlots {
  /** 自定义主文字。有插槽时不再显示 `label`。 */
  default?: () => unknown
  icon?: () => unknown
}
