import type { ComputedRef } from 'vue'
import type { NormalizedTriggerVariant } from './triggerVariant.js'
import { computed } from 'vue'
import { usePressFeedback } from '../composables/usePressFeedback.js'
import '../../styles/selector-press.css'

/** 带按压缩放的控件框类名，样式见 `styles/selector-press.css`。 */
export const TRIGGER_PRESS_CLASS = 'astryx-selector-press'

/** 控件框此刻的按压状态：`rest` 能按，`open` 自己的列表开着，`off` 禁用或只读。 */
export const TRIGGER_PRESS_STATE = 'data-trigger-press'

export interface TriggerPressState {
  variant: NormalizedTriggerVariant
  isOpen: boolean
  /** 没禁用也不是只读。 */
  canActivate: boolean
}

/**
 * Selector、MultiSelector、ComplexSelector 控件框的按压（上游三者共用的 triggerGhost、triggerSecondary
 * 按压样式加 `usePressFeedback`）。
 *
 * 每种外观的框都是触屏按压模型的可按表面。ghost 和 secondary 再画按压色、按下缩到 0.98、
 * 松手回弹；自己的列表开着时不缩，列表贴着静止的框；禁用、只读时不缩也不画按压色。
 * input 外观只是带边框的表单框，按下没有缩放和按压色。返回值用 `v-bind` 摊到控件框上。
 */
export function useTriggerPress(state: () => TriggerPressState): ComputedRef<Readonly<Record<string, string>>> {
  const { pressableProps } = usePressFeedback({ hasOverlay: false })
  return computed(() => {
    const { variant, isOpen, canActivate } = state()
    if (variant === 'input')
      return pressableProps
    const pressState = !canActivate ? 'off' : isOpen ? 'open' : 'rest'
    return { ...pressableProps, class: TRIGGER_PRESS_CLASS, [TRIGGER_PRESS_STATE]: pressState }
  })
}
