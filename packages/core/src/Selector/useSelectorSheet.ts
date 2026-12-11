import type { ComputedRef, Ref, WritableComputedRef } from 'vue'
import type { AdaptivePresentation } from '../composables/internal/presentation.js'
import { computed, onMounted, watch } from 'vue'
import { preloadBottomSheet } from '../BottomSheet/lazyBottomSheet.js'
import { useHeldPresentation } from '../layer/useHeldPresentation.js'

export interface SelectorSheet {
  /** 列表现在在底部弹层里：打开时选定，保持到弹层退场播完。 */
  isSheet: ComputedRef<boolean>
  /** 底部弹层的开关，关掉时收起列表。 */
  sheetOpen: WritableComputedRef<boolean>
  /** 锚定浮层是否打开。 */
  popoverOpen: ComputedRef<boolean>
  /** 打开的列表已经在页面上。底部弹层还在加载时为假：这时没有选项可看，移动高亮的键和键入的字母都不起作用。 */
  isListShown: ComputedRef<boolean>
  /** 接到 BottomSheet 的 `motionComplete` 上。 */
  onSheetMotionComplete: (motion: 'entering' | 'exiting') => void
}

/** Selector 和 MultiSelector 共用的呈现控制：浮层还是底部弹层（上游 useSelectorPresentation）。 */
export function useSelectorSheet(
  presentation: () => AdaptivePresentation,
  combobox: { isOpen: { value: boolean }, close: () => void },
  sheetSlot: Readonly<Ref<HTMLElement | null>>,
  /** 列表挂到页面上时调用：底部弹层加载完才挂出列表，打开时的选项要在那时滚进视野。 */
  onListShown?: () => void,
): SelectorSheet {
  const { isSheet, settle } = useHeldPresentation(presentation, () => combobox.isOpen.value)
  // 底部弹层按需加载（LazyBottomSheet）：只用浮层的页面不请求它；会用底部弹层时挂载后就先加载好，
  // 打开时它已经在了。
  onMounted(() => {
    watch(isSheet, (sheet) => {
      if (sheet)
        void preloadBottomSheet()
    }, { immediate: true })
  })
  const sheetOpen = computed({
    get: () => isSheet.value && combobox.isOpen.value,
    set: (open: boolean) => {
      if (!open && combobox.isOpen.value)
        combobox.close()
    },
  })
  const isListShown = computed(() => combobox.isOpen.value && (!isSheet.value || sheetSlot.value != null))
  watch(isListShown, (shown) => {
    if (shown)
      onListShown?.()
  })
  return {
    isSheet,
    sheetOpen,
    popoverOpen: computed(() => combobox.isOpen.value && !isSheet.value),
    isListShown,
    onSheetMotionComplete: (motion) => {
      if (motion === 'exiting')
        settle()
    },
  }
}
