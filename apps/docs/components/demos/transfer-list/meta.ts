import type { DemoMeta } from '../../demo-infra/demoMeta'
import { transferListOverview as demo } from './index'

export const meta = {
  slug: 'transfer-list',
  group: 'Form Controls',
  family: 'Selector',
  order: 34,
  en: 'Transfer List',
  zh: '穿梭列表',
  demo,
} satisfies DemoMeta
