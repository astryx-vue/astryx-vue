import type { Ref } from 'vue'
import { computed, hasInjectionContext, inject, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { themeReducesMotionKey } from '../motion/reducedMotionMark.js'

function readMatches(query: string): boolean {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function')
    return false
  return window.matchMedia(query).matches
}

/** 每条查询只挂一个监听，所有用到它的组件共用：一个页面里几百个组件读同一条查询时不会有几百个监听。 */
interface SharedQuery {
  list: MediaQueryList
  listeners: Set<(matches: boolean) => void>
  onChange: (event: MediaQueryListEvent) => void
}

/** 按 `window.matchMedia` 这个函数分开存：换了实现（测试里常见）就是另一套，不会拿到旧的监听。 */
const sharedByMatcher = new WeakMap<object, Map<string, SharedQuery>>()

export function watchMediaQuery(query: string, listener: (matches: boolean) => void): () => void {
  let sharedQueries = sharedByMatcher.get(window.matchMedia)
  if (sharedQueries == null) {
    sharedQueries = new Map()
    sharedByMatcher.set(window.matchMedia, sharedQueries)
  }
  const queries = sharedQueries
  let shared = queries.get(query)
  if (shared == null) {
    const list = window.matchMedia(query)
    const created: SharedQuery = {
      list,
      listeners: new Set(),
      onChange: (event) => {
        for (const notify of created.listeners)
          notify(event.matches)
      },
    }
    list.addEventListener('change', created.onChange)
    queries.set(query, created)
    shared = created
  }
  const entry = shared
  entry.listeners.add(listener)
  listener(entry.list.matches)
  return () => {
    entry.listeners.delete(listener)
    if (entry.listeners.size === 0) {
      entry.list.removeEventListener('change', entry.onChange)
      queries.delete(query)
    }
  }
}

/** 问“减少动态效果”设置的特性，不带值或带 `reduce`；以及它的 `no-preference` 写法。 */
const REDUCE_MOTION_FEATURE = /\(\s*prefers-reduced-motion\s*(?::\s*reduce\s*)?\)/gi
const NO_PREFERENCE_FEATURE = /\(\s*prefers-reduced-motion\s*:\s*no-preference\s*\)/gi
/** 在窗口里永远成立、永远不成立的条件，放在长查询里顶替设置的回答。 */
const ALWAYS_MATCHES = '(min-width: 0px)'
const NEVER_MATCHES = '(not (min-width: 0px))'

/**
 * 主题设了 `motion.reducedMotion: 'always'` 时实际要问的查询：把设置当作打开，
 * `reduce` 永远成立，`no-preference` 永远不成立，查询里别的特性照常决定。
 */
function withReduceMotionOn(query: string): string {
  return query
    .replace(NO_PREFERENCE_FEATURE, NEVER_MATCHES)
    .replace(REDUCE_MOTION_FEATURE, ALWAYS_MATCHES)
}

/** 改写后只剩一个顶替条件的查询，答案是定死的；服务端也给这个答案，水合前后一致。 */
function fixedAnswer(query: string, asked: string): boolean | undefined {
  if (asked === query)
    return undefined
  const trimmed = asked.trim()
  if (trimmed === ALWAYS_MATCHES)
    return true
  if (trimmed === NEVER_MATCHES)
    return false
  return undefined
}

/**
 * 对应原版 Astryx 的 `hooks/useMediaQuery`。
 *
 * Tracks a CSS media query as a ref. The first value is read during setup so a
 * layout decision does not have to wait for mount, and changes are followed
 * while the component is alive. All callers of one query share one listener.
 *
 * Under a Theme with `motion.reducedMotion: 'always'` the Reduce Motion
 * setting counts as on: a `(prefers-reduced-motion: reduce)` query matches,
 * on the server too, and a `no-preference` one does not.
 */
export function useMediaQuery(query: string): Ref<boolean> {
  const themeReducesMotion = hasInjectionContext() ? inject(themeReducesMotionKey, null) : null
  const asked = computed(() => themeReducesMotion?.value === true ? withReduceMotionOn(query) : query)
  const fixed = computed(() => fixedAnswer(query, asked.value))
  const matches = ref(fixed.value ?? readMatches(asked.value))
  let stop: (() => void) | null = null

  function follow(next: string): void {
    stop?.()
    stop = watchMediaQuery(next, (value) => {
      matches.value = value
    })
  }

  onMounted(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function')
      return
    follow(asked.value)
    watch(asked, follow)
  })

  onBeforeUnmount(() => {
    stop?.()
    stop = null
  })

  return computed(() => fixed.value ?? matches.value)
}
