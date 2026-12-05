import type { PopoverAlignment, PopoverPlacement } from '@astryx-vue/core'
import type { MaybeRefOrGetter, VNodeChild } from 'vue'

/** 导览结束的原因。 */
export type TourEndReason = 'complete' | 'skip' | 'close' | 'escape' | 'backdrop'

/** 一步开始时锚点不在文档里该怎么办：居中显示、跳过这一步，或者结束导览。 */
export type TourMissingAnchorBehavior = 'center' | 'skipStep' | 'endTour'

/** 导览的一步。 */
export interface TourStep {
  /** 这一步的名字，在 `steps` 里唯一。 */
  id: string
  /** 说明框的标题，也是对话框的名字。 */
  title: string
  /** 说明框的正文：文字，或者返回节点的函数。 */
  body?: string | (() => VNodeChild)
  /**
   * 这一步讲的元素。说明框挨着它，外面套一圈高亮。不传时说明框显示在视口正中。
   * 传模板 ref 或返回元素的函数。
   */
  anchorRef?: MaybeRefOrGetter<HTMLElement | null | undefined>
  /**
   * 说明框在锚点的哪一边。
   * @default 'below'
   */
  placement?: PopoverPlacement
  /**
   * 说明框沿那一边怎么对齐。
   * @default 'start'
   */
  alignment?: PopoverAlignment
  /**
   * 读锚点之前先跑，比如打开锚点所在的面板。返回 Promise 时等它完成；被拒绝算锚点缺失。
   */
  showAction?: () => void | Promise<void>
}

export interface TourProps {
  /**
   * 按顺序排的步骤。想让某一步可有可无，就把它从数组里拿掉：步数和上一步、下一步都跟着数组走。
   */
  steps: readonly TourStep[]
  /** 当前一步的 id，用 `v-model:activeId` 绑定。`null` 表示导览没在运行。 */
  activeId: string | null
  /**
   * 一步开始时 `anchorRef` 里没有文档中的元素：居中显示、跳到下一步，或者结束导览。
   * @default 'center'
   */
  missingAnchorBehavior?: TourMissingAnchorBehavior
  /**
   * 一步显示时，把不在视口里的锚点滚进来。
   * @default true
   */
  hasScrollIntoView?: boolean
  /**
   * 显示步数（「2 of 5」）。
   * @default false
   */
  hasStepCount?: boolean
  /**
   * 显示结束导览的「跳过」按钮。
   * @default false
   */
  hasSkipButton?: boolean
  /**
   * 压暗锚点以外的页面。有遮罩的一步是模态的：Tab 留在说明框里，按在外面结束导览。
   * 在导览开始前设好，显示中途改它不受支持。
   * @default false
   */
  hasBackdrop?: boolean
  /** 「下一步」按钮的文字，替换内置翻译。 */
  nextLabel?: string
  /** 「完成」按钮的文字，替换内置翻译。 */
  doneLabel?: string
  /** 「跳过」按钮的文字，替换内置翻译。 */
  skipLabel?: string
}

export interface TourEmits {
  /**
   * 上一步、下一步或跳过要去的那一步的 id；当前一步从数组里拿掉时，接替它的那一步的 id。
   * 支持 `v-model:activeId`。
   */
  'update:activeId': [id: string]
  /** 导览结束，带原因。收到后把 `activeId` 设成 `null`。 */
  'end': [reason: TourEndReason]
  /** 每个开始时没有锚点的步骤触发一次。 */
  'missingAnchor': [id: string]
}

export interface TargetRect {
  top: number
  left: number
  width: number
  height: number
  radius: string
}
