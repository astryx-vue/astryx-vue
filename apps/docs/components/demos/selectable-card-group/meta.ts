import type { DemoMeta } from '../../demo-infra/demoMeta'
import { selectableCardGroupPlans as demo } from './index'

export const meta = {
  slug: 'selectable-card-group',
  group: 'Form Controls',
  order: 33,
  en: 'Selectable Card Group',
  zh: '可选卡片组',
  demo,
} satisfies DemoMeta
