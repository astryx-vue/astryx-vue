import type { ComputedRef, Ref } from 'vue'
import type { ResolvedColorMode } from './colorMode.js'
import type { ThemeDefinition } from './types.js'
import { computed, inject } from 'vue'
import { themeContextKey } from './context.js'
import { usePageReadable, useResolvedColorMode } from './useResolvedColorMode.js'

export interface ThemeIdentity {
  /** The nearest theme, or `undefined` outside a `Theme`. */
  theme: ComputedRef<ThemeDefinition | undefined>
  /** Effective light or dark mode. `system` is resolved. */
  mode: ComputedRef<ResolvedColorMode>
  /** Whether the document can be read (after mount). */
  pageReadable: Ref<boolean>
}

/**
 * 读出 `useTheme` 解析 token 所依据的主题和实际深浅模式，但不解析 token 本身。
 * 只需要知道主题或模式何时变化的地方（比如背景测量的缓存键）用它，
 * 不必加载默认 token 表、也不必展开整套 token。
 *
 * 内部工具，不从包入口导出。
 */
export function useThemeIdentity(): ThemeIdentity {
  const context = inject(themeContextKey, null)
  const pageReadable = usePageReadable()
  const mode = useResolvedColorMode(() => context?.value.mode, pageReadable)
  const theme = computed(() => context?.value.theme)
  return { theme, mode, pageReadable }
}
