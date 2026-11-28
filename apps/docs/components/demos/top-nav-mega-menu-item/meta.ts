import type { DemoMeta } from '../../demo-infra/demoMeta'
import { topNavMegaMenuItemOverview as demo } from './index'

export const meta = {
  slug: 'top-nav-mega-menu-item',
  group: 'Navigation',
  family: 'Navigation',
  order: 21,
  en: 'Top Nav Mega Menu Item',
  zh: '顶部导航大菜单项',
  isHiddenFromOverview: true,
  demo,
} satisfies DemoMeta
