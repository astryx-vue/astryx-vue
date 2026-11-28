import type { DemoMeta } from '../../demo-infra/demoMeta'
import { chatSendButtonOverview as demo } from './index'

export const meta = {
  slug: 'chat-send-button',
  group: 'Chat',
  family: 'Chat',
  order: 11,
  en: 'Chat Send Button',
  zh: '发送按钮',
  isHiddenFromOverview: true,
  demo,
} satisfies DemoMeta
