/**
 * @file progressBarMotion.ts
 * @input 无：只读 motion/uikit 的动效表
 * @output reducedMotionPulseVars：减少动态效果下不确定进度条的呼吸变量
 * @position ProgressBar 的动效层，只给 ProgressBar.vue 用，数值取自 motion/uikit/progressBar
 */

import { resolveMotion } from '../motion/resolveMotion.js'
import { formatMotionRoleValue } from '../motion/roles.js'
import { progressBar } from '../motion/uikit/progressBar.js'
import { timing } from '../motion/uikit/timing.js'

/**
 * 减少动态效果下，不确定进度条的填充不再滑动，铺满轨道只让不透明度呼吸：
 * 每一程取 `progress.reducedMotionPulseMs`，走 `timing.curves.move` 曲线，降到下限再回来。
 * 这是个忙等循环，主题节奏不缩放它。
 */
export function reducedMotionPulseVars(): Record<string, string> {
  const pulseMs = resolveMotion(null, progressBar, 'reducedMotionPulseMs')
  const curve = resolveMotion(null, timing.curves.move)
  return {
    '--_progress-bar-pulse': `${pulseMs}ms`,
    '--_progress-bar-pulse-curve': formatMotionRoleValue('curve', curve),
    '--_progress-bar-pulse-floor': String(progressBar.reducedMotionPulseFloor),
  }
}
