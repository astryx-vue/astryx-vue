import type { DemoMeta } from '../../demo-infra/demoMeta'
import { avatarGroupOverflowOverview as demo } from './index'

export const meta = {
  slug: 'avatar-group-overflow',
  group: 'Content',
  family: 'Avatar',
  order: 3,
  en: 'Avatar Group Overflow',
  zh: '头像组溢出',
  isHiddenFromOverview: true,
  demo,
} satisfies DemoMeta
