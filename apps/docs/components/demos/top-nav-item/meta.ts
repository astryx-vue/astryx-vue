import type { DemoMeta } from '../../demo-infra/demoMeta'
import { topNavItemOverview as demo } from './index'

export const meta = {
  slug: 'top-nav-item',
  group: 'Navigation',
  family: 'Navigation',
  order: 18,
  en: 'Top Nav Item',
  zh: '顶部导航项',
  isHiddenFromOverview: true,
  demo,
} satisfies DemoMeta
