import type { DemoMeta } from '../../demo-infra/demoMeta'
import { contextMenuOverview as demo } from './index'

export const meta = {
  slug: 'context-menu',
  group: 'Action',
  family: 'Context Menu',
  order: 2,
  en: 'Context Menu',
  zh: '上下文菜单',
  isHiddenFromOverview: true,
  demo,
} satisfies DemoMeta
