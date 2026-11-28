import type { DemoMeta } from '../../demo-infra/demoMeta'
import { syntaxThemeOverview as demo } from './index'

export const meta = {
  slug: 'syntax-theme',
  group: 'Utility',
  family: 'Utilities',
  order: 5,
  en: 'Syntax Theme',
  zh: '语法主题',
  isHiddenFromOverview: true,
  demo,
} satisfies DemoMeta
