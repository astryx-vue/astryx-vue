/** 星级尺寸：16 / 24 / 32 像素。 */
export type RatingSize = 'sm' | 'md' | 'lg'

export interface RatingProps {
  /** 分组的可访问名称，例如 "Your rating"。 */
  label: string
  /** 当前评分：交互态为 0 到 `max` 的整数，`null` 或 `0` 表示未评；只读态可为小数（如 `4.3`）。 */
  modelValue: number | null
  /** 星星总数。@default 5 */
  max?: number
  /** 只读模式：渲染为单个带文本名称的 `img`，支持小数部分填充，不占 Tab 停靠点。@default false */
  isReadOnly?: boolean
  /** 禁用修改，保持可聚焦并公告禁用状态。@default false */
  isDisabled?: boolean
  /** 点击、轻点或按 Space 再次选中当前星级时清空为 `null`。方向键、Home、End 和 Enter 永不清空。@default false */
  isClearable?: boolean
  /** 星星尺寸。@default 'md' */
  size?: RatingSize
  /** 自定义某颗星或只读评分的可访问名称，覆盖默认多语言文案。 */
  getStarLabel?: (star: number, max: number) => string
}

export interface RatingEmits {
  'update:modelValue': [value: number | null]
}

export const STAR_PATH
  = 'M12 2.5l2.94 5.96 6.56.95-4.75 4.63 1.12 6.53L12 17.5l-5.87 3.07 1.12-6.53L2.5 9.41l6.56-.95L12 2.5z'

export const CHOICE_KEYS = new Set([
  'ArrowUp',
  'ArrowDown',
  'ArrowLeft',
  'ArrowRight',
  'Home',
  'End',
  ' ',
  'Enter',
])

export function clampRating(value: number | null, max: number, whole: boolean): number {
  if (value == null || !Number.isFinite(value) || value <= 0)
    return 0
  const clamped = Math.min(value, max)
  return whole ? Math.round(clamped) : clamped
}

export function normalizeMax(max: number): number {
  return Number.isFinite(max) ? Math.max(1, Math.floor(max)) : 5
}

export function invokeEventHandler<E extends Event>(handler: unknown, event: E): void {
  if (typeof handler === 'function') {
    (handler as (e: E) => void)(event)
  }
  else if (Array.isArray(handler)) {
    for (const fn of handler) {
      if (typeof fn === 'function')
        (fn as (e: E) => void)(event)
    }
  }
}
