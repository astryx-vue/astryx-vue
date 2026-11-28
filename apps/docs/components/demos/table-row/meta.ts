import type { DemoMeta } from '../../demo-infra/demoMeta'
import { tableRowOverview as demo } from './index'

export const meta = {
  slug: 'table-row',
  group: 'Table & List',
  family: 'Table',
  order: 11,
  en: 'Table Row',
  zh: '表格行',
  isHiddenFromOverview: true,
  // 原版这个组件页没有顶部预览，只在总览卡片里用。
  cardDemo: demo,
} satisfies DemoMeta
