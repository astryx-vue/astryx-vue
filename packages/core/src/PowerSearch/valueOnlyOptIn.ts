import type { Ref } from 'vue'
import type { PowerSearchLookup } from './config.js'
import { watch } from 'vue'
import { isDevBuild } from '../composables/internal/devBuild.js'
import { devWarn } from '../composables/useDevWarning.js'
import { findDisallowedOptIns } from './valueOnlyMatches.js'

/**
 * 开发期：字段设了 `isValueMatchAllowed: false`，它的运算符却设了 `isValueOnlyMatchAllowed` 时警告。
 * 同一段警告文字一次挂载只打一次，配置改出新的组合时再打。
 */
export function useValueOnlyOptInWarning(lookup: Readonly<Ref<PowerSearchLookup>>): void {
  if (!isDevBuild())
    return
  const warned = new Set<string>()
  watch(lookup, (current) => {
    const pairs = findDisallowedOptIns(current)
    if (pairs.length === 0)
      return
    const message = `${pairs.map(({ field, operator }) => `field "${field}", operator "${operator}"`).join('; ')}: \`isValueOnlyMatchAllowed\` adds no value-only match while the field sets \`isValueMatchAllowed: false\`, which turns off every value suggestion of the field. Remove one of the two.`
    if (warned.has(message))
      return
    warned.add(message)
    devWarn('PowerSearch', message)
  }, { immediate: true })
}
