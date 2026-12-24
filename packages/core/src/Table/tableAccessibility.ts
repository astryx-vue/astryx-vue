import type { TableAccessibilityModule, TablePlugin } from './types.js'
import { resolveRowModel } from './plugins/virtualization/admission.js'

const pluginNames = new WeakMap<object, string>()

/** 记录具名插件的名称，仅用于无障碍插槽的开发期警告文案。 */
export function nameTablePlugin(plugin: object, name: string): void {
  pluginNames.set(plugin, name)
}

/** 按结构判定一个值是不是合法的 `TableAccessibilityModule`。 */
export function isTableAccessibilityModule(value: unknown): value is TableAccessibilityModule {
  if (typeof value !== 'object' || value == null)
    return false
  const candidate = value as Record<string, unknown>
  return (candidate.mode === 'grid' || candidate.mode === 'treeGrid')
    && typeof candidate.plugin === 'function'
}

/** 从 `accessibility` prop 和插件默认模块里选出当前生效的模块（`null` 强制原生表格）。 */
export function resolveTableAccessibilityModule<T extends Record<string, unknown>>(
  accessibilityProp: unknown,
  plugins: readonly TablePlugin<T>[],
): TableAccessibilityModule | null {
  if (accessibilityProp === null)
    return null
  if (isTableAccessibilityModule(accessibilityProp))
    return accessibilityProp
  if (accessibilityProp !== undefined)
    return null
  for (const plugin of plugins) {
    const candidate = plugin.accessibility?.defaultModule
    if (isTableAccessibilityModule(candidate))
      return candidate
  }
  return null
}

/** 构造非法 `accessibility` prop 或冲突插件默认模块的开发期诊断信息；无问题时返回空字符串。 */
export function describeTableAccessibilitySource<T extends Record<string, unknown>>(
  accessibilityProp: unknown,
  plugins: readonly TablePlugin<T>[],
): string {
  if (accessibilityProp === null || isTableAccessibilityModule(accessibilityProp))
    return ''
  if (accessibilityProp !== undefined)
    return 'accessibility is not a module: pass a {mode, plugin} module, or null. Table uses no module from it.'

  let winner: { module: TableAccessibilityModule, plugin: object } | null = null
  for (const plugin of plugins) {
    const candidate = plugin.accessibility?.defaultModule
    if (!isTableAccessibilityModule(candidate))
      continue
    if (winner == null) {
      winner = { module: candidate, plugin }
      continue
    }
    if (winner.module.mode !== candidate.mode) {
      const firstName = pluginNames.get(winner.plugin) ?? 'unknown'
      const secondName = pluginNames.get(plugin) ?? 'unknown'
      return `plugins "${firstName}" (${winner.module.mode}) and "${secondName}" (${candidate.mode}) declare conflicting default accessibility modules. Table uses "${firstName}"; pass accessibility explicitly to choose.`
    }
  }
  return ''
}

export interface TableAccessibilityAdmissionFacts {
  dataMode: boolean
  plugins: readonly TablePlugin[]
  hasRowVirtualization: boolean
  hasCallerRole: boolean
  hasUniqueKeys: boolean
}

/** 检查无障碍模块是否满足全部准入条件；返回使其保持惰性的原因，满足时返回空字符串。 */
export function describeTableAccessibilityInertness(
  module: TableAccessibilityModule,
  facts: TableAccessibilityAdmissionFacts,
): string {
  if (!facts.dataMode)
    return `Table accessibility module "${module.mode}" only activates in data mode.`
  const rowModel = resolveRowModel(facts.plugins)
  if (rowModel !== 'flat')
    return `Table accessibility module "${module.mode}" requires a flat row model (got "${rowModel}").`
  if (facts.hasRowVirtualization)
    return `Table accessibility module "${module.mode}" cannot activate together with row virtualization.`
  if (facts.hasCallerRole)
    return `Table accessibility module "${module.mode}" does not activate when a custom role is set on Table.`
  if (!facts.hasUniqueKeys)
    return `Table accessibility module "${module.mode}" requires every row to have a unique, valid string idKey.`
  return ''
}

/** 按表格实际渲染方式检查每一行键是否非空且唯一。 */
export function hasUniqueStringRowKeys<T extends Record<string, unknown>>(
  rows: readonly T[],
  idKey: string | ((row: T) => string),
): boolean {
  const seen = new Set<string>()
  for (let i = 0; i < rows.length; i++) {
    const raw = typeof idKey === 'function' ? idKey(rows[i]!) : rows[i]![idKey]
    if (raw == null || (typeof raw !== 'string' && typeof raw !== 'number'))
      return false
    if (typeof raw === 'number' && !Number.isFinite(raw))
      return false
    const key = String(raw)
    if (key.length === 0 || seen.has(key))
      return false
    seen.add(key)
  }
  return true
}
