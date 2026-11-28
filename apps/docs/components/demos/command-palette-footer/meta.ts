import type { DemoMeta } from '../../demo-infra/demoMeta'
import { commandPaletteFooterOverview as demo } from './index'

export const meta = {
  slug: 'command-palette-footer',
  group: 'Overlay',
  family: 'Command Palette',
  order: 16,
  en: 'Command Palette Footer',
  zh: '命令面板页脚',
  isHiddenFromOverview: true,
  demo,
} satisfies DemoMeta
