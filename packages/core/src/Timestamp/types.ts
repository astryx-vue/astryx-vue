import type { LinkRoot } from '../Link/types.js'
import type { TextColor, TextSize, TextType, TextWeight } from '../Text/types.js'
import type { TimestampTooltipEntry } from './tooltipEntries.js'

export type TimestampFormat
  = | 'relative'
    | 'relative_short'
    | 'auto'
    | 'date'
    | 'date_long'
    | 'date_weekday'
    | 'date_time'
    | 'time'
    | 'system_date'
    | 'system_date_time'
    | 'system_time'
    | 'unix_seconds'

export type TimestampColor = TextColor | 'disabled'

export interface TimestampProps {
  value: string | number
  /** @default 'auto' */
  format?: TimestampFormat
  /**
   * 绝对格式所用的 IANA 时区，如 `'UTC'`、`'America/Los_Angeles'`。不写（或写 `'local'`）就是观看者自己的时区。
   * 写明时区后，服务端和浏览器写出同一段文字，是显示绝对时间又不想水合不一致的办法；
   * 不写则服务端的文字取决于服务端所在的时区。相对格式不指向具体时刻，它显示的文字不受影响，
   * `tooltipEntries` 里没写 `timezoneID` 的行仍然跟随它。不认识的标识在开发期警告一次，回到观看者的时区。
   */
  timezoneID?: string
  /** Seconds before `auto` switches from relative to date_time. @default 604800 */
  autoThreshold?: number
  /** @default true */
  hasTooltip?: boolean
  tooltipEntries?: readonly TimestampTooltipEntry[]
  /** Append a short zone name to `date_time` and `time`. @default false */
  isTimezoneShown?: boolean
  /** Refresh a relative reading on a live interval. @default false */
  isLive?: boolean
  /** @default 'supporting' */
  type?: TextType
  size?: TextSize
  /** @default 'secondary' */
  color?: TimestampColor
  weight?: TextWeight
  /**
   * 让时间戳变成链接的地址，比如评论的永久链接。链接走共用的链接组件（`as`，其次 LinkProvider 给的，最后 `<a>`），
   * 由它拿 Tab 停靠点并当悬停卡片的触发器：悬停和键盘聚焦打开卡片，触屏轻点跟随链接。
   * 事件监听和其余属性仍落在 `<time>` 上。导航规则拒绝的地址不渲染链接。
   */
  href?: string
  /** `href` 用的自定义链接组件，比如路由的链接。优先于 LinkProvider 给的组件，只在有 `href` 时生效。 */
  as?: LinkRoot
  /** 链接的 `target`。`'_blank'` 会给 `rel` 补上 `noopener noreferrer`，和 Link 一样。只在有 `href` 时生效。 */
  target?: string
  /** 链接的 `rel`。只在有 `href` 时生效。 */
  rel?: string
}

export type { TimestampTooltipEntry, TimestampTooltipFormat, TimestampTooltipLine } from './tooltipEntries.js'
