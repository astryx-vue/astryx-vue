import type { DemoMeta } from '../../demo-infra/demoMeta'
import { sideNavCollapseButtonOverview as demo } from './index'

export const meta = {
  slug: 'side-nav-collapse-button',
  group: 'Navigation',
  family: 'Navigation',
  order: 13,
  en: 'Side Nav Collapse Button',
  zh: '侧边导航收起按钮',
  isHiddenFromOverview: true,
  demo,
} satisfies DemoMeta
