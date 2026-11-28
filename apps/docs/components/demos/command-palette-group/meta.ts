import type { DemoMeta } from '../../demo-infra/demoMeta'
import { commandPaletteGroupOverview as demo } from './index'

export const meta = {
  slug: 'command-palette-group',
  group: 'Overlay',
  family: 'Command Palette',
  order: 14,
  en: 'Command Palette Group',
  zh: '命令面板分组',
  isHiddenFromOverview: true,
  demo,
} satisfies DemoMeta
