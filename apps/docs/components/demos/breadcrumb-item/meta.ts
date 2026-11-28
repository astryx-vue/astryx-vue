import type { DemoMeta } from '../../demo-infra/demoMeta'
import { breadcrumbItemOverview as demo } from './index'

export const meta = {
  slug: 'breadcrumb-item',
  group: 'Navigation',
  family: 'Breadcrumbs',
  order: 1,
  en: 'Breadcrumb Item',
  zh: '面包屑项',
  isHiddenFromOverview: true,
  demo,
} satisfies DemoMeta
