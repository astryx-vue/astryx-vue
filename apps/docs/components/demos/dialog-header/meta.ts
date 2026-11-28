import type { DemoMeta } from '../../demo-infra/demoMeta'
import { dialogHeaderOverview as demo } from './index'

export const meta = {
  slug: 'dialog-header',
  group: 'Overlay',
  family: 'Dialog',
  order: 4,
  en: 'Dialog Header',
  zh: '对话框页眉',
  isHiddenFromOverview: true,
  demo,
} satisfies DemoMeta
