import type { DemoMeta } from '../../demo-infra/demoMeta'
import { layoutFooterOverview as demo } from './index'

export const meta = {
  slug: 'layout-footer',
  group: 'Layout',
  family: 'Layout',
  order: 13,
  en: 'Layout Footer',
  zh: '布局页脚',
  isHiddenFromOverview: true,
  demo,
} satisfies DemoMeta
