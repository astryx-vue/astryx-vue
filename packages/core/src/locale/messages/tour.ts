import type { AstryxLocale } from '../types.js'
import { formatCount } from './shared.js'

/** lab 的产品导览：气泡里的按钮和进度。字段名对应 `@astryx.tour.*` 的最后一段。 */
export interface TourMessages {
  /** 回到上一步的按钮。 */
  back: string
  /** 去下一步的按钮，最后一步以外都有。 */
  next: string
  /** 最后一步的按钮，按下就结束导览。 */
  done: string
  /** 可选的「跳过」按钮，按下就在最后一步之前结束导览。 */
  skip: string
  /** 右上角关闭（X）按钮的读屏名称。 */
  close: string
  /** 气泡里的进度，比如「2 of 5」：当前是第几步，一共几步。 */
  stepCount: (current: number, total: number) => string
}

export const tourMessages: Record<AstryxLocale, TourMessages> = {
  'en': {
    back: 'Back',
    next: 'Next',
    done: 'Done',
    skip: 'Skip',
    close: 'Close tour',
    stepCount: (current, total) => `${formatCount(current, 'en')} of ${formatCount(total, 'en')}`,
  },
  'zh-CN': {
    back: '上一步',
    next: '下一步',
    done: '完成',
    skip: '跳过',
    close: '关闭导览',
    stepCount: (current, total) => `第 ${formatCount(current, 'zh-CN')} 步，共 ${formatCount(total, 'zh-CN')} 步`,
  },
}
