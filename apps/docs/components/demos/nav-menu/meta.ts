import type { DemoMeta } from '../../demo-infra/demoMeta'
import { navMenuOverview as demo } from './index'

export const meta = {
  slug: 'nav-menu',
  group: 'Navigation',
  family: 'Navigation',
  order: 7,
  en: 'Nav Menu',
  zh: '导航菜单',
  isHiddenFromOverview: true,
  demo,
} satisfies DemoMeta
