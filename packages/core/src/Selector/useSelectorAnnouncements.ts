import { computed, watch } from 'vue'
import { useBusyAnnouncement } from '../composables/internal/busyAnnouncement.js'
import { useAnnounce } from '../composables/useAnnounce.js'
import { searchResultMessage } from './searchResultMessage.js'

export interface SelectorAnnouncementsOptions {
  isOpen: () => boolean
  isLoading: () => boolean
  query: () => string
  matchCount: () => number
  emptyText: () => string
  emptySearchText: () => string
  loadingText: () => string
  resultCount: (count: number) => string
}

/**
 * Selector 给读屏的播报：加载中念一句「加载中」，面板打开或搜索结果变化时念结果条数（或没有结果）。
 * 结果要念的时候，还没念出去的「加载中」随即收回。
 */
export function useSelectorAnnouncements(options: SelectorAnnouncementsOptions): void {
  const announce = useAnnounce()
  const settleBusy = useBusyAnnouncement(options.isLoading, options.loadingText)
  const announcement = computed(() => searchResultMessage({
    isOpen: options.isOpen(),
    isLoading: options.isLoading(),
    query: options.query(),
    matchCount: options.matchCount(),
    emptyText: options.emptyText(),
    emptySearchText: options.emptySearchText(),
    resultCount: options.resultCount,
  }))

  watch(announcement, (message) => {
    if (!message)
      return
    settleBusy()
    announce(message)
  })
}
