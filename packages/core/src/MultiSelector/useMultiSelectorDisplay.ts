import type { ComputedRef } from 'vue'
import type { AstryxMessages } from '../locale/messages.js'
import type { MultiSelectorOptionData, MultiSelectorProps } from './types.js'
import { computed } from 'vue'
import { useOverflow } from '../composables/useOverflow.js'
import { getLocaleDirection } from '../InternationalizationProvider/direction.js'
import { useAstryxLocale } from '../locale/context.js'
import { useListPartsFormatter } from '../locale/useListFormatter.js'
import { textDirection } from '../utils/textDirection.js'

export interface MultiSelectorDisplayHost {
  props: MultiSelectorProps
  selectedOptions: ComputedRef<MultiSelectorOptionData[]>
  messages: ComputedRef<Pick<AstryxMessages, 'multiSelector'>>
}

export interface MultiSelectorDisplay {
  overflow: ReturnType<typeof useOverflow>
  visibleBadgeCount: ComputedRef<number>
  hiddenBadgeCount: ComputedRef<number>
  measureMoreLabel: ComputedRef<string>
  labelParts: ComputedRef<readonly LabelPart[]>
  formattedValue: ComputedRef<string | undefined>
}

/**
 * labels 触发器文字里的一段。`isolated` 的是一项（一个标签或 +N），单独成段排，
 * 不让相邻一项的中性字符（逗号、数字）并进它的方向；其余是语言加的分隔文字。
 */
export interface LabelPart {
  readonly text: string
  readonly isolated: boolean
  readonly dir?: 'ltr' | 'rtl'
}

/** 触发器上已选项的展示：徽标折叠成 +N、逗号拼起来的文字、调用方自己格式化的文字。 */
export function useMultiSelectorDisplay(host: MultiSelectorDisplayHost): MultiSelectorDisplay {
  const { props, selectedOptions, messages } = host
  const badgeCount = computed(() => selectedOptions.value.length)
  const overflow = useOverflow(badgeCount, { gap: 4 })
  const visibleBadgeCount = computed(() => Math.min(overflow.visibleCount.value, props.maxBadges ?? 3, badgeCount.value))
  const hiddenBadgeCount = computed(() => Math.max(0, badgeCount.value - visibleBadgeCount.value))
  const measureMoreLabel = computed(() => messages.value.multiSelector.more(Math.max(hiddenBadgeCount.value, 1)))
  const formattedValue = computed(() => {
    if (selectedOptions.value.length === 0 || props.formatValue == null || props.triggerDisplay === 'badges')
      return undefined
    return props.formatValue(selectedOptions.value.map(option => ({ value: option.value, label: option.label })))
  })
  const formatListParts = useListPartsFormatter()
  const locale = useAstryxLocale()
  // +N 是列表的最后一项，所以语言的连接词落在它前面，不落在显示出来的标签之间。
  // 每一项单独成段：标签取自己的方向，+N 取语言的方向，保持文案里的样子。
  // 调用方用 formatValue 格式化的文字原样作为一段。
  const labelParts = computed<readonly LabelPart[]>(() => {
    if (formattedValue.value != null)
      return [{ text: formattedValue.value, isolated: false }]
    const labels = selectedOptions.value.map(option => option.label)
    const shown = labels.slice(0, props.maxBadges)
    const extra = labels.length - shown.length
    if (shown.length === 0)
      return []
    const countIndex = extra > 0 ? shown.length : -1
    const countDirection = getLocaleDirection(locale.value)
    let elementIndex = -1
    return formatListParts.value(extra > 0 ? [...shown, messages.value.multiSelector.more(extra)] : shown).map((part) => {
      if (part.type !== 'element')
        return { text: part.value, isolated: false }
      elementIndex += 1
      return { text: part.value, isolated: true, dir: elementIndex === countIndex ? countDirection : textDirection(part.value) }
    })
  })
  return { overflow, visibleBadgeCount, hiddenBadgeCount, measureMoreLabel, labelParts, formattedValue }
}
