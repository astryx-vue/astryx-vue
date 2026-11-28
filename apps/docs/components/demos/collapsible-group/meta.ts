import type { DemoMeta } from '../../demo-infra/demoMeta'
import { collapsibleGroupOverview as demo } from './index'

export const meta = {
  slug: 'collapsible-group',
  group: 'Container',
  family: 'Collapsible',
  order: 4,
  en: 'Collapsible Group',
  zh: '折叠组',
  isHiddenFromOverview: true,
  demo,
} satisfies DemoMeta
