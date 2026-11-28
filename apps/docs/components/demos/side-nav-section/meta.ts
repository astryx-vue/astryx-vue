import type { DemoMeta } from '../../demo-infra/demoMeta'
import { sideNavSectionOverview as demo } from './index'

export const meta = {
  slug: 'side-nav-section',
  group: 'Navigation',
  family: 'Navigation',
  order: 12,
  en: 'Side Nav Section',
  zh: '侧边导航分组',
  isHiddenFromOverview: true,
  demo,
} satisfies DemoMeta
