import type { CatalogEntry, ComponentDeprecation, DemoMeta } from './demoMeta'
import type { DocsLocale } from './docs-i18n'
import type { ComponentGroup } from './groups'
import type { SidebarItem } from './sidebarTree'
import { assembleCatalog } from './demoMeta'
import { COMPONENT_GROUPS, GROUP_TITLES } from './groups'
import { buildSidebar } from './sidebarTree'

export type { ComponentGroup }
export { COMPONENT_GROUPS, GROUP_TITLES }

const metaModules = import.meta.glob<DemoMeta>(
  '../demos/*/meta.ts',
  { eager: true, import: 'meta' },
)

/**
 * Every documented component. Sidebar, catalog page, and route parser all read
 * this list. Add `demos/<slug>/meta.ts` instead of editing the list by hand.
 */
export const COMPONENT_CATALOG: readonly CatalogEntry[] = assembleCatalog(Object.values(metaModules))

export type ComponentSlug = (typeof COMPONENT_CATALOG)[number]['slug']

export type ComponentCatalogEntry = CatalogEntry

export const COMPONENT_SLUGS: readonly ComponentSlug[] = COMPONENT_CATALOG.map(entry => entry.slug)

export function isComponentSlug(value: string): value is ComponentSlug {
  return (COMPONENT_SLUGS as readonly string[]).includes(value)
}

export function componentName(locale: DocsLocale, slug: ComponentSlug): string {
  const entry = COMPONENT_CATALOG.find(item => item.slug === slug)
  return entry === undefined ? slug : entry[locale]
}

/** 文档里声明了废弃的组件返回它的废弃信息，其余返回 undefined。 */
export function componentDeprecation(slug: string): ComponentDeprecation | undefined {
  return COMPONENT_CATALOG.find(item => item.slug === slug)?.deprecated
}

export interface CatalogGroup {
  id: ComponentGroup
  title: string
  entries: readonly ComponentCatalogEntry[]
}

/**
 * 组件总览的分组：去掉标了 `isHiddenFromOverview` 的页面和空组。
 * 组内和上游总览一样按组件名字母排序；侧栏仍按 `order` 排。
 */
export function catalogGroups(locale: DocsLocale): CatalogGroup[] {
  return COMPONENT_GROUPS
    .map(group => ({
      id: group,
      title: GROUP_TITLES[locale][group],
      entries: COMPONENT_CATALOG
        .filter(entry => entry.group === group && entry.isHiddenFromOverview !== true)
        .sort((a, b) => a.slug.localeCompare(b.slug)),
    }))
    .filter(group => group.entries.length > 0)
}

export type { SidebarFamily, SidebarItem, SidebarLink } from './sidebarTree'

export function sidebarItems(locale: DocsLocale): SidebarItem[] {
  return buildSidebar(COMPONENT_CATALOG, locale)
}
