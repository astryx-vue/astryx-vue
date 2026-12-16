import { readFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { mount } from '@vue/test-utils'
import { afterEach, describe, expect, it } from 'vitest'
import { h, nextTick } from 'vue'
import TopNav from './TopNav.vue'
import TopNavMegaMenu from './TopNavMegaMenu.vue'
import TopNavMegaMenuItem from './TopNavMegaMenuItem.vue'
import TopNavMenu from './TopNavMenu.vue'

const css = readFileSync(resolve(dirname(fileURLToPath(import.meta.url)), '../../styles/top-nav.css'), 'utf8')

/** 选择器（原样出现、紧挨着 `{` 或在同一个选择器列表里）在 `block` 中所有规则的声明块拼在一起。 */
function rule(block: string, selector: string): string {
  const escaped = selector.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
  return [...block.matchAll(new RegExp(`${escaped}(?:,[^{]*)?\\s*\\{([^}]*)\\}`, 'g'))].map(match => match[1]).join('\n')
}

/** 所有 `@media <query> {` 块拼在一起。 */
function media(query: string): string {
  const head = `@media ${query} {`
  const blocks: string[] = []
  for (let start = css.indexOf(head); start >= 0; start = css.indexOf(head, start + 1)) {
    let depth = 0
    for (let index = start + head.length - 1; index < css.length; index++) {
      if (css[index] === '{') {
        depth++
      }
      else if (css[index] === '}' && --depth === 0) {
        blocks.push(css.slice(start, index + 1))
        break
      }
    }
  }
  expect(blocks.length, head).toBeGreaterThan(0)
  return blocks.join('\n')
}

function nextFrame(): Promise<void> {
  return new Promise(done => requestAnimationFrame(() => done()))
}

describe('精选面板的进场与退场（样式）', () => {
  it('不用共用的缩放进场', () => {
    expect(rule(css, '.astryx-nav-disclosure__panel.astryx-top-nav-mega__panel')).toContain('animation: none')
  })

  it('从上方 4px 处淡入，退场原路退回并淡出', () => {
    for (const selector of ['.astryx-top-nav-mega-enter-from', '.astryx-top-nav-mega-leave-to']) {
      const from = rule(css, selector)
      expect(from, selector).toContain('opacity: 0')
      expect(from, selector).toContain('transform: translateY(-4px)')
    }
  })

  it('时长和缓动读主题变量', () => {
    for (const selector of ['.astryx-top-nav-mega-enter-active', '.astryx-top-nav-mega-leave-active']) {
      const active = rule(css, selector)
      expect(active, selector).toContain('transition-property: opacity, transform')
      expect(active, selector).toContain('transition-duration: var(--astryx-duration-medium-min')
      expect(active, selector).toContain('transition-timing-function: var(--astryx-ease-standard')
    }
  })

  it('系统减少动态效果时不上浮，只过渡透明度', () => {
    const reduced = media('(prefers-reduced-motion: reduce)')
    expect(rule(reduced, '.astryx-top-nav-mega-enter-from')).toContain('transform: none')
    expect(rule(reduced, '.astryx-top-nav-mega-enter-active')).toContain('transition-property: opacity;')
  })

  it('系统减少动态效果时，触屏上 200ms 淡入淡出，鼠标上立刻出现', () => {
    const coarse = rule(media('(prefers-reduced-motion: reduce) and (pointer: coarse)'), '.astryx-top-nav-mega-enter-active')
    expect(coarse).toContain('transition-duration: var(--_astryx-reduced-motion-fade-duration, 200ms)')
    expect(coarse).toContain('transition-timing-function: var(--_astryx-reduced-motion-fade-easing, cubic-bezier(0.42, 0, 0.58, 1))')
    const fine = rule(media('(prefers-reduced-motion: reduce) and (not (pointer: coarse))'), '.astryx-top-nav-mega-enter-active')
    expect(fine).toContain('transition-duration: 0s')
  })
})

describe('精选面板的进场与退场（组件）', () => {
  afterEach(() => {
    document.body.innerHTML = ''
  })

  function mountWith(child: () => ReturnType<typeof h>) {
    return mount(TopNav, {
      attachTo: document.body,
      global: { stubs: { transition: false } },
      slots: { default: child },
    })
  }

  it('打开时套上进场过渡，关闭时播完退场才卸载', async () => {
    const wrapper = mountWith(() => h(TopNavMegaMenu, { label: 'Solutions' }, () => h(TopNavMegaMenuItem, { title: 'Teams' })))
    const trigger = wrapper.get('.astryx-top-nav-menu__trigger')

    await trigger.trigger('click')
    await nextTick()
    const panel = document.body.querySelector('.astryx-top-nav-mega__panel')!
    expect(panel.classList).toContain('astryx-top-nav-mega-enter-from')
    expect(panel.classList).toContain('astryx-top-nav-mega-enter-active')

    await trigger.trigger('click')
    await nextTick()
    expect(document.body.querySelector('.astryx-top-nav-mega__panel')?.classList).toContain('astryx-top-nav-mega-leave-active')

    await nextFrame()
    await nextFrame()
    await nextFrame()
    expect(document.body.querySelector('.astryx-top-nav-mega__panel')).toBeNull()
    wrapper.unmount()
  })

  it('顶栏的普通菜单仍用共用的缩放进场，关闭时立刻卸载', async () => {
    const wrapper = mountWith(() => h(TopNavMenu, { items: [{ label: 'Open' }], label: 'Share' }))
    const trigger = wrapper.get('.astryx-top-nav-menu__trigger')

    await trigger.trigger('click')
    await nextTick()
    const panel = document.body.querySelector('.astryx-nav-disclosure__panel')!
    expect([...panel.classList].some(name => name.includes('-enter-'))).toBe(false)

    await trigger.trigger('click')
    await nextTick()
    expect(document.body.querySelector('.astryx-nav-disclosure__panel')).toBeNull()
    wrapper.unmount()
  })
})
