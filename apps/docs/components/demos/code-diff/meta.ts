import type { DemoMeta } from '../../demo-infra/demoMeta'
import { codeDiffOverview as demo } from './index'

export const meta = {
  slug: 'code-diff',
  group: 'Content',
  order: 18,
  en: 'Code Diff',
  zh: '代码差异',
  demo,
} satisfies DemoMeta
