import type { DemoMeta } from '../../demo-infra/demoMeta'
import { centerOverview as demo } from './index'

export const meta = {
  slug: 'center',
  group: 'Layout',
  family: 'Layout',
  order: 0,
  en: 'Center',
  zh: '居中容器',
  isHiddenFromOverview: true,
  demo,
} satisfies DemoMeta
