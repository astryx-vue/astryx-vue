import type { DropdownMenuOption } from './types.js'
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { flushPromises, mount } from '@vue/test-utils'
import { afterEach, describe, expect, it } from 'vitest'
import DropdownMenu from './DropdownMenu.vue'

const css = readFileSync(join(process.cwd(), 'packages/core/styles/dropdown-menu.css'), 'utf8')
const checkboxCss = readFileSync(join(process.cwd(), 'packages/core/styles/checkbox-indicator.css'), 'utf8')

afterEach(() => {
  document.body.innerHTML = ''
})

const items: DropdownMenuOption[] = [
  { label: 'Rename' },
  { type: 'checkbox', label: 'Show archived', checked: false },
  {
    type: 'radio',
    label: 'Sort by',
    value: 'newest',
    items: [{ value: 'newest', label: 'Newest' }],
  },
  { label: 'More', items: [{ label: 'Inspect' }] },
]

describe('dropdownMenu 混排行尺寸', () => {
  it.each([
    ['sm', 'var(--astryx-spacing-1, 4px)'],
    ['md', 'var(--astryx-spacing-1-5, 6px)'],
    ['lg', 'var(--astryx-spacing-2, 8px)'],
  ] as const)('%s 的 action、submenu、checkbox、radio 共用行内边距', (size, padding) => {
    const selector = `.astryx-dropdown-menu .astryx-item.astryx-dropdown-menu-item[data-menu-size='${size}']`
    const start = css.indexOf(selector)
    expect(start).toBeGreaterThan(-1)
    expect(css.slice(start, css.indexOf('}', start))).toContain(`padding-block: ${padding}`)
    expect(css).not.toContain('.astryx-dropdown-menu-item:not([role=\'menuitemcheckbox\'], [role=\'menuitemradio\'])')
  })

  it('指示器保持 20/24px，并用负块向边距留在文字行高里', () => {
    for (const [size, pixels] of [['sm', 20], ['md', 24]] as const) {
      const selector = `.astryx-dropdown-menu-mark[data-size='${size}']`
      const start = css.indexOf(selector)
      expect(start).toBeGreaterThan(-1)
      expect(css.slice(start, css.indexOf('}', start))).toContain(`margin-block: min(0px, calc((1lh - ${pixels}px) / 2))`)
    }
    expect(checkboxCss).toMatch(/\.astryx-checkbox-indicator \{[^}]*width: 24px;[^}]*height: 24px;/)
    expect(checkboxCss).toMatch(/\.astryx-checkbox-indicator\[data-size='sm'\] \{[^}]*width: 20px;[^}]*height: 20px;/)
    expect(css).toContain('.astryx-dropdown-menu-radio[data-size=\'sm\']')
  })

  it.each(['sm', 'md', 'lg'] as const)('%s 混排菜单的每类行都收到尺寸，指示器尺寸不随 lg 放大', async (size) => {
    const wrapper = mount(DropdownMenu, {
      attachTo: document.body,
      props: { button: { label: 'Menu', size }, items },
    })
    wrapper.get('button').element.click()
    await flushPromises()
    const rows = [...document.querySelectorAll<HTMLElement>('.astryx-dropdown-menu-item')]
    expect(rows.map(row => row.getAttribute('role'))).toEqual(expect.arrayContaining(['menuitem', 'menuitemcheckbox', 'menuitemradio']))
    expect(rows.some(row => row.getAttribute('aria-haspopup') === 'menu')).toBe(true)
    for (const row of rows)
      expect(row.getAttribute('data-menu-size')).toBe(size)
    const marks = [...document.querySelectorAll<HTMLElement>('.astryx-dropdown-menu-mark')]
    expect(marks.length).toBeGreaterThan(0)
    for (const mark of marks)
      expect(mark.getAttribute('data-size')).toBe(size === 'sm' ? 'sm' : 'md')
    wrapper.unmount()
  })
})
