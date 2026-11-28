import type { DemoMeta } from '../../demo-infra/demoMeta'
import { layoutHeaderOverview as demo } from './index'

export const meta = {
  slug: 'layout-header',
  group: 'Layout',
  family: 'Layout',
  order: 14,
  en: 'Layout Header',
  zh: '布局页眉',
  isHiddenFromOverview: true,
  demo,
} satisfies DemoMeta
