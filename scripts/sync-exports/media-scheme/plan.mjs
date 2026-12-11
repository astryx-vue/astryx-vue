// 算出媒体表面要重新声明哪些主题根 token，以及每个 token 在表面上写什么值。
//
// 打包器把 `light-dark()` 降级成 `var()` 开关后，自定义属性会在声明它的元素上解析这些开关。
// 主题根声明的 token 于是按页面的配色定死，媒体表面只能继承这个结果。
// 表面把这些 token 原样再声明一遍，开关就改在表面上解析，取表面自己的配色。
import { references, replaceReferences, switchesWithScheme } from './values.mjs'

/**
 * `rootTokens`、`conditionalTokens`、`surfaceTokens` 来自 collectTheme。
 *
 * 返回：
 * - `redeclared`：token → 表面上写的值，按主题根的声明顺序；
 * - `skipped`：依赖配色、但引用了表面自己声明而主题没有声明的 token，
 *   主题算不出根上的值，就不重新声明，表面照旧继承根上的结果。
 *
 * 规则：
 * - 值里有 `light-dark()`，或引用了依赖配色的主题 token，这个 token 就依赖配色；
 *   只经由主题没声明的 token（core 的默认值）依赖配色的不算。
 * - 表面自己声明的 token 不重新声明。
 * - 重新声明的值引用表面自己声明的 token 时，换成主题根上那个 token 的值：
 *   不降级时根先解析这个引用，表面继承的是根的值，替换后两边一致。
 * - 条件块（如 `@media`）改写了要内联的 token 或要重新声明的 token 时直接报错：
 *   表面只写了基础值，条件生效时会和根对不上，需要人来决定怎么处理。
 */
export function planSurfaceTokens({ rootTokens, conditionalTokens, surfaceTokens }) {
  const dependence = new Map()

  const schemeDependent = (token, visiting = new Set()) => {
    if (dependence.has(token))
      return dependence.get(token)
    const value = rootTokens.get(token)
    if (value === undefined || visiting.has(token))
      return false
    visiting.add(token)
    const result = switchesWithScheme(value)
      || [...references(value)].some(name => schemeDependent(name, visiting))
    visiting.delete(token)
    dependence.set(token, result)
    return result
  }

  const assertUnconditional = (token, role) => {
    const condition = conditionalTokens.get(token)
    if (condition !== undefined)
      throw new Error(`${token} 在条件块里被改写（${condition}），媒体表面${role}它时无法跟着条件变化`)
  }

  class MissingSurfaceToken extends Error {}

  const inlineSurfaceTokens = (value, stack) => replaceReferences(value, (name) => {
    if (!surfaceTokens.has(name))
      return undefined
    const own = rootTokens.get(name)
    if (own === undefined)
      throw new MissingSurfaceToken(name)
    if (stack.includes(name))
      throw new Error(`token 互相引用成环：${[...stack, name].join(' → ')}`)
    assertUnconditional(name, '内联')
    return inlineSurfaceTokens(own, [...stack, name])
  })

  const redeclared = new Map()
  const skipped = new Map()
  for (const [token, value] of rootTokens) {
    if (surfaceTokens.has(token) || !schemeDependent(token))
      continue
    try {
      const surfaceValue = inlineSurfaceTokens(value, [token])
      assertUnconditional(token, '重新声明')
      redeclared.set(token, surfaceValue)
    }
    catch (error) {
      if (!(error instanceof MissingSurfaceToken))
        throw error
      skipped.set(token, error.message)
    }
  }
  return { redeclared, skipped }
}
