import type { DemoMeta } from '../../demo-infra/demoMeta'
import { chatLayoutScrollButtonOverview as demo } from './index'

export const meta = {
  slug: 'chat-layout-scroll-button',
  group: 'Chat',
  family: 'Chat',
  order: 2,
  en: 'Chat Layout Scroll Button',
  zh: '滚到底按钮',
  isHiddenFromOverview: true,
  demo,
} satisfies DemoMeta
