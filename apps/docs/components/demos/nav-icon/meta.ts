import type { DemoMeta } from '../../demo-infra/demoMeta'
import { navIconOverview as demo } from './index'

export const meta = {
  slug: 'nav-icon',
  group: 'Navigation',
  family: 'Navigation',
  order: 5,
  en: 'Nav Icon',
  zh: '导航图标',
  isHiddenFromOverview: true,
  demo,
} satisfies DemoMeta
