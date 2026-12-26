/**
 * @file namedPlugins.ts
 * @input RichTextEditor / RichTextView 的 `plugins` prop
 * @output 读取命名插件对象的辅助函数与内置插件键集合
 * @position @astryx-vue/richtext 内部工具，由 RichTextEditor 与 RichTextView 共享
 */

import type { VNode, VNodeChild } from 'vue'
import { Fragment, h, isVNode } from 'vue'

export type NamedPlugins = Readonly<Record<string, VNodeChild>>

export const EDITOR_BUILT_IN_PLUGIN_KEYS: ReadonlySet<string> = new Set([
  'history',
  'list',
  'link',
  'markdownShortcuts',
  'table',
  'tabIndentation',
])

export const VIEW_BUILT_IN_PLUGIN_KEYS: ReadonlySet<string> = new Set([
  'table',
])

/** 只有普通对象（非 VNode、非数组）才视作命名插件映射。 */
export function namedPluginsOf(plugins: unknown): NamedPlugins | null {
  if (
    plugins == null
    || typeof plugins !== 'object'
    || Array.isArray(plugins)
    || isVNode(plugins)
    || Object.getPrototypeOf(plugins) !== Object.prototype
  ) {
    return null
  }
  return plugins as NamedPlugins
}

/** 只有真正的 VNode 才算替换项（`h(Fragment)` 可用来关闭内置插件）；absent/`null`/`false` 等均保留内置插件。 */
export function getNamedPluginEntry(
  plugins: unknown,
  key: string,
): VNode | null {
  const entry = namedPluginsOf(plugins)?.[key]
  if (!isVNode(entry))
    return null
  // Vue 卸载 children 为 null 的 Fragment VNode 会抛错，这里统一规整为空数组。
  if (entry.type === Fragment && entry.children == null)
    return h(Fragment, [])
  return entry
}

/** 判断调用方是否为某个内置插件键提供了替换项。 */
export function hasNamedPluginEntry(
  plugins: unknown,
  key: string,
): boolean {
  return getNamedPluginEntry(plugins, key) !== null
}

/** 判断调用方是否通过空 Fragment 关闭了某个内置插件。 */
export function isBuiltInPluginOff(
  plugins: unknown,
  key: string,
): boolean {
  const entry = namedPluginsOf(plugins)?.[key]
  return (
    isVNode(entry)
    && entry.type === Fragment
    && (entry.children == null || (Array.isArray(entry.children) && entry.children.length === 0))
  )
}

/** 渲染除内置插件键之外的其余命名插件条目（按对象键顺序），无额外条目时返回 null。 */
export function renderAddedPlugins(
  plugins: unknown,
  builtInKeys: ReadonlySet<string>,
): VNode | null {
  const named = namedPluginsOf(plugins)
  if (named == null)
    return null
  const added = Object.keys(named)
    .filter(name => !builtInKeys.has(name))
    .map(name => h(Fragment, { key: name }, [named[name]]))
  return added.length > 0 ? h(Fragment, null, added) : null
}
