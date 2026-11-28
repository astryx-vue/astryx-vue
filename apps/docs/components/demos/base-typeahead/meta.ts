import type { DemoMeta } from '../../demo-infra/demoMeta'
import { baseTypeaheadOverview as demo } from './index'

export const meta = {
  slug: 'base-typeahead',
  group: 'Form Controls',
  family: 'Typeahead',
  order: 28,
  en: 'Base Typeahead',
  zh: '基础自动补全',
  isHiddenFromOverview: true,
  demo,
} satisfies DemoMeta
