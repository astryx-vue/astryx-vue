import { readFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { describe, expect, it } from 'vitest'
import { GROUP_PRESS_POINTERS, PRESS_GROUP_ITEM_ATTRIBUTE, pressGroupItemProps } from './pressGroupItem.js'

const here = dirname(fileURLToPath(import.meta.url))
const source = (path: string): string => readFileSync(resolve(here, path), 'utf8')

describe('pressGroupItem', () => {
  it('标记的值是组跟踪的指针类型，默认手指和笔', () => {
    expect(pressGroupItemProps()).toEqual({ [PRESS_GROUP_ITEM_ATTRIBUTE]: 'touch pen' })
    expect(GROUP_PRESS_POINTERS).toEqual(['touch', 'pen'])
    expect(pressGroupItemProps(['touch'])).toEqual({ [PRESS_GROUP_ITEM_ATTRIBUTE]: 'touch' })
  })

  it('单独用的按钮和切换按钮只读这个不带依赖的模块，不加载组的按压跟踪', () => {
    expect(source('./pressGroupItem.ts')).not.toMatch(/^import /m)
    for (const component of ['../../Button/Button.vue', '../../ToggleButton/ToggleButton.vue']) {
      const text = source(component)
      expect(text).toContain('/composables/internal/pressGroupItem.js\'')
      expect(text).not.toContain('useActionGroupTracking')
      expect(text).not.toContain('actionGroupTracker')
    }
  })
})
