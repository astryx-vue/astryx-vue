import type { DemoMeta } from '../../demo-infra/demoMeta'
import { navItemOverview as demo } from './index'

export const meta = {
  slug: 'nav-item',
  group: 'Navigation',
  family: 'Navigation',
  order: 4,
  en: 'Nav Item',
  zh: '导航项',
  isHiddenFromOverview: true,
  demo,
} satisfies DemoMeta
