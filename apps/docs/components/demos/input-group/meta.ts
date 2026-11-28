import type { DemoMeta } from '../../demo-infra/demoMeta'
import { inputGroupOverview as demo } from './index'

export const meta = {
  slug: 'input-group',
  group: 'Form Controls',
  family: 'Field',
  order: 11,
  en: 'Input Group',
  zh: '输入框组',
  isHiddenFromOverview: true,
  demo,
} satisfies DemoMeta
