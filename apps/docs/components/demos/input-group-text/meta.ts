import type { DemoMeta } from '../../demo-infra/demoMeta'
import { inputGroupTextOverview as demo } from './index'

export const meta = {
  slug: 'input-group-text',
  group: 'Form Controls',
  family: 'Field',
  order: 12,
  en: 'Input Group Text',
  zh: '输入框组文本',
  isHiddenFromOverview: true,
  // 原版这个组件页没有顶部预览，只在总览卡片里用。
  cardDemo: demo,
} satisfies DemoMeta
