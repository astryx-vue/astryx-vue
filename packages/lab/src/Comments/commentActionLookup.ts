import { defineComponent, h, onMounted, ref } from 'vue'

export type CommentActionId = 'resolve' | 'reopen' | 'react' | 'reply' | 'link'

/** OverflowList 为了量宽度给每一项渲染一份隐藏副本，副本都在这个容器里。 */
const MEASURE_COPY_SELECTOR = '.astryx-overflow-list__measure'

function isMeasureCopy(element: Element): boolean {
  return element.closest(MEASURE_COPY_SELECTOR) != null
}

/** 评论头部某个操作按钮看得见的那一份；量宽度用的隐藏副本不算，它拿不到焦点。 */
export function visibleCommentAction(
  root: HTMLElement | null,
  action: CommentActionId,
): HTMLElement | null {
  const candidates = root?.querySelectorAll<HTMLElement>(
    `[data-comment-actions-list] [data-comment-action="${action}"]`,
  ) ?? []
  return Array.from(candidates).find(element => !isMeasureCopy(element)) ?? null
}

export function commentMoreMenuTrigger(root: HTMLElement | null): HTMLElement | null {
  return root?.querySelector<HTMLElement>('[data-comment-more-menu] button') ?? null
}

/**
 * 包住 OverflowList 的一项，告诉插槽它是不是量宽度用的隐藏副本。副本只需要和真按钮一样宽，
 * 不该带受控打开的浮层或提示，否则会和真按钮各开一份。
 */
export const CommentOverflowItem = defineComponent({
  name: 'AstryxCommentOverflowItem',
  setup(_, { slots }) {
    const host = ref<HTMLElement | null>(null)
    const isCopy = ref(false)
    onMounted(() => {
      isCopy.value = host.value != null && isMeasureCopy(host.value)
    })
    return () => h('span', { ref: host, style: { display: 'contents' } }, slots.default?.({ isMeasureCopy: isCopy.value }))
  },
})
