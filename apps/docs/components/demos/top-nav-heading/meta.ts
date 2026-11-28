import type { DemoMeta } from '../../demo-infra/demoMeta'
import { topNavHeadingOverview as demo } from './index'

export const meta = {
  slug: 'top-nav-heading',
  group: 'Navigation',
  family: 'Navigation',
  order: 17,
  en: 'Top Nav Heading',
  zh: '顶部导航标题',
  isHiddenFromOverview: true,
  demo,
} satisfies DemoMeta
