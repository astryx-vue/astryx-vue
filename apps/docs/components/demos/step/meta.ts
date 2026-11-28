import type { DemoMeta } from '../../demo-infra/demoMeta'
import { stepOverview as demo } from './index'

export const meta = {
  slug: 'step',
  group: 'Navigation',
  family: 'Stepper',
  order: 24,
  en: 'Step',
  zh: '步骤',
  isHiddenFromOverview: true,
  demo,
} satisfies DemoMeta
