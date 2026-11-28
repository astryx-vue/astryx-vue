import type { DemoMeta } from '../../demo-infra/demoMeta'
import { mediaThemeOverview as demo } from './index'

export const meta = {
  slug: 'media-theme',
  group: 'Utility',
  family: 'Utilities',
  order: 4,
  en: 'Media Theme',
  zh: '媒体主题',
  isHiddenFromOverview: true,
  demo,
} satisfies DemoMeta
