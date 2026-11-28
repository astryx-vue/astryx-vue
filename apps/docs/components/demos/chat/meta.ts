import type { DemoMeta } from '../../demo-infra/demoMeta'
import { chatOverview as demo } from './index'

export const meta = {
  slug: 'chat',
  group: 'Chat',
  family: 'Chat',
  order: 0,
  en: 'Chat',
  zh: '对话',
  isHiddenFromOverview: true,
  demo,
} satisfies DemoMeta
