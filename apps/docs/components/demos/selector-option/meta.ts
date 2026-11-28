import type { DemoMeta } from '../../demo-infra/demoMeta'
import { selectorOptionOverview as demo } from './index'

export const meta = {
  slug: 'selector-option',
  group: 'Form Controls',
  family: 'Selector',
  order: 20,
  en: 'Selector Option',
  zh: '选择器选项',
  isHiddenFromOverview: true,
  demo,
} satisfies DemoMeta
