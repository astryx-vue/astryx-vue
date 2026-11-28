import type { DemoMeta } from '../../demo-infra/demoMeta'
import { fieldStatusOverview as demo } from './index'

export const meta = {
  slug: 'field-status',
  group: 'Form Controls',
  family: 'Field',
  order: 9,
  en: 'Field Status',
  zh: '字段状态',
  isHiddenFromOverview: true,
  demo,
} satisfies DemoMeta
