import type { DemoMeta } from '../../demo-infra/demoMeta'
import { commentPinShowcase as demo } from './index'

export const meta = {
  slug: 'comment-pin',
  group: 'Chat',
  order: 16,
  en: 'Comment Pin',
  zh: '批注锚点',
  demo,
} satisfies DemoMeta
