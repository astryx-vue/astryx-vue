import type { ToastItem } from './types.js'
import { writeAnnouncement } from '../composables/internal/announceChannel.js'

/**
 * 通过共用的播报区域念一条提示的正文，并记下它已经念过，视口之后显示它时不再念第二遍。
 *
 * 用在视口的 live 区域念不到的时候：视口还没加载时的纯文本，以及视口加载出来时
 * 已经在等着的提示（live 区域和文字一起出现时，很多读屏软件不念）。
 * `within` 是提示所在的元素：在打开的模态对话框里时，写进那个对话框的播报区域。
 */
export function announceToastOnce(toast: ToastItem, within?: Element | null): void {
  if (toast.isAnnounced === true || toast.isExiting)
    return
  toast.isAnnounced = true
  const text = toast.body.trim()
  if (text === '')
    return
  writeAnnouncement(text, toast.type === 'error' ? 'assertive' : 'polite', { within })
}
