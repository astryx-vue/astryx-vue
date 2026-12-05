import type { CommentsProps, CommentUser } from './types.js'
import { readFileSync } from 'node:fs'
import { resolve as resolvePath } from 'node:path'
import { enableAutoUnmount, flushPromises, mount } from '@vue/test-utils'
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest'
import { defineComponent, h, nextTick, ref } from 'vue'
import { commentMoreMenuTrigger, visibleCommentAction } from './commentActionLookup.js'
import Comments from './Comments.vue'

vi.mock('../EmojiPicker/emojiData.js', () => ({
  loadBundledCategories: () => Promise.resolve([]),
  bundledGroupLabelKey: () => undefined,
  resetBundledCategories: vi.fn(),
}))

enableAutoUnmount(afterEach)

const VIEWER: CommentUser = { id: 'avery', name: 'Avery Kim' }
const OTHER: CommentUser = { id: 'maya', name: 'Maya Chen' }

// happy-dom 不排版：头部操作 OverflowList 的可用宽度和每个按钮的宽度由这里给出，
// 「重新打开」是文字按钮，比图标按钮宽。
const layout = { row: 0 }
const ACTION_WIDTHS: Record<string, number> = { resolve: 32, reopen: 80, react: 32, reply: 32, link: 32 }

function isInActionsList(element: Element): boolean {
  return element.closest('[data-comment-actions-list]') != null
}

function widthOf(element: HTMLElement): number {
  if (!isInActionsList(element))
    return 0
  if (element.classList.contains('astryx-overflow-list__row'))
    return layout.row
  if (element.parentElement?.classList.contains('astryx-overflow-list__measure') === true) {
    const action = element.querySelector('[data-comment-action]')?.getAttribute('data-comment-action')
    return action == null ? 0 : (ACTION_WIDTHS[action] ?? 0)
  }
  return 0
}

// 只记下观察头部操作列表的回调；relayout() 模拟浏览器在宽度变化后通知它们。
const listObservers = new Set<ResizeObserverStub>()

class ResizeObserverStub {
  constructor(private readonly callback: ResizeObserverCallback) {}
  observe(target: Element): void {
    if (isInActionsList(target))
      listObservers.add(this)
  }

  unobserve(): void {}
  disconnect(): void {
    listObservers.delete(this)
  }

  notify(): void {
    this.callback([], this as unknown as ResizeObserver)
  }
}

class IntersectionObserverStub {
  observe(): void {}
  unobserve(): void {}
  disconnect(): void {}
  takeRecords(): IntersectionObserverEntry[] {
    return []
  }
}

async function settle(): Promise<void> {
  await flushPromises()
  await nextTick()
  await new Promise<void>(resolve => setTimeout(resolve, 0))
}

async function relayout(row: number): Promise<void> {
  layout.row = row
  for (const observer of [...listObservers])
    observer.notify()
  await settle()
}

function threadSurface(threadId: string): HTMLElement {
  const surface = document.querySelector(`[data-thread-id="${threadId}"]`)
  if (!(surface instanceof HTMLElement))
    throw new Error(`Thread not found: ${threadId}`)
  return surface
}

function menuRows(): string[] {
  return Array.from(document.querySelectorAll<HTMLElement>('.astryx-dropdown-menu [role="menuitem"]'))
    .map(row => row.textContent?.trim() ?? '')
}

function menuRow(label: string): HTMLElement {
  const row = Array.from(document.querySelectorAll<HTMLElement>('.astryx-dropdown-menu [role="menuitem"]'))
    .find(candidate => candidate.textContent?.includes(label))
  if (row == null)
    throw new Error(`Menu row not found: ${label}`)
  return row
}

function mountThread(initiallyResolved: boolean, options: { onReopen?: () => void, extra?: Partial<CommentsProps> } = {}) {
  const isResolved = ref(initiallyResolved)
  const Host = defineComponent({
    setup: () => () => h('div', { style: 'height: 600px' }, [
      h(Comments, {
        comments: [{ id: 'open', author: OTHER, body: 'Open thread', createdAt: '2026-09-30T19:00:00Z', isResolved: isResolved.value }],
        currentUser: VIEWER,
        onSubmit: vi.fn(),
        onResolveThread: () => { isResolved.value = true },
        onReopenThread: () => {
          options.onReopen?.()
          isResolved.value = false
        },
        ...options.extra,
      }),
    ]),
  })
  mount(Host, { attachTo: document.body })
  return isResolved
}

const offsetWidth = Object.getOwnPropertyDescriptor(HTMLElement.prototype, 'offsetWidth')
const originalMatches = HTMLElement.prototype.matches
const popoverOpenState = new WeakMap<HTMLElement, boolean>()

beforeAll(() => {
  Object.defineProperty(HTMLElement.prototype, 'offsetWidth', {
    configurable: true,
    get(this: HTMLElement) {
      return widthOf(this)
    },
  })
  HTMLElement.prototype.showPopover = function (this: HTMLElement) {
    popoverOpenState.set(this, true)
    const event = new Event('toggle')
    Object.defineProperty(event, 'newState', { value: 'open' })
    this.dispatchEvent(event)
  }
  HTMLElement.prototype.hidePopover = function (this: HTMLElement) {
    popoverOpenState.set(this, false)
    const event = new Event('toggle')
    Object.defineProperty(event, 'newState', { value: 'closed' })
    this.dispatchEvent(event)
  }
  Object.defineProperty(HTMLElement.prototype, 'matches', {
    configurable: true,
    writable: true,
    value(this: HTMLElement, selector: string): boolean {
      if (selector === ':popover-open')
        return popoverOpenState.get(this) ?? false
      return originalMatches.call(this, selector)
    },
  })
})

beforeEach(() => {
  layout.row = 0
  listObservers.clear()
  vi.stubGlobal('ResizeObserver', ResizeObserverStub)
  vi.stubGlobal('IntersectionObserver', IntersectionObserverStub)
  Element.prototype.scrollIntoView = () => {}
})

afterEach(() => {
  vi.unstubAllGlobals()
  document.body.innerHTML = ''
})

afterAll(() => {
  if (offsetWidth != null)
    Object.defineProperty(HTMLElement.prototype, 'offsetWidth', offsetWidth)
  Object.defineProperty(HTMLElement.prototype, 'matches', {
    configurable: true,
    writable: true,
    value: originalMatches,
  })
})

describe('comment actions in a narrow header', () => {
  it('collapses actions from the end into the more menu, Copy link first and the resolve control last', async () => {
    mountThread(false, { extra: { onReact: vi.fn() } })
    await settle()
    // Mark as resolved and Add reaction fit; Reply and Copy link do not.
    await relayout(70)
    const surface = threadSurface('open')
    expect(visibleCommentAction(surface, 'resolve')).not.toBeNull()
    expect(visibleCommentAction(surface, 'react')).not.toBeNull()
    expect(visibleCommentAction(surface, 'reply')).toBeNull()
    expect(visibleCommentAction(surface, 'link')).toBeNull()
    commentMoreMenuTrigger(surface)!.click()
    await settle()
    expect(menuRows()).toEqual(['Reply', 'Copy comment link'])

    await relayout(10)
    expect(visibleCommentAction(surface, 'resolve')).toBeNull()
    commentMoreMenuTrigger(surface)!.click()
    await settle()
    commentMoreMenuTrigger(surface)!.click()
    await settle()
    const rows = menuRows()
    expect(rows.slice(0, 3)).toEqual(['Mark as resolved', 'Reply', 'Copy comment link'])
    expect(document.querySelector('.astryx-dropdown-menu-section-heading')?.textContent?.trim()).toBe('Add reaction')
    expect(rows.length).toBeGreaterThan(3)
  })

  it('moves every action into the more menu when the header has no room left', async () => {
    // The list's row keeps a 1px floor, so a full header reads as no room rather than not laid out.
    const css = readFileSync(resolvePath(__dirname, '../../styles/comment-thread.css'), 'utf8')
    expect(css).toMatch(/\.astryx-comment-actions-list > \.astryx-overflow-list__row \{[^}]*min-width: 1px;/)
    mountThread(false)
    await settle()
    await relayout(1)
    const surface = threadSurface('open')
    expect(visibleCommentAction(surface, 'resolve')).toBeNull()
    commentMoreMenuTrigger(surface)!.click()
    await settle()
    expect(menuRows()).toEqual(['Mark as resolved', 'Reply', 'Copy comment link'])
  })

  it('puts collapsed actions above a divider and the comment\'s own Copy link, Edit and Delete', async () => {
    const Host = defineComponent({
      setup: () => () => h('div', { style: 'height: 600px' }, [
        h(Comments, {
          comments: [{ id: 'mine', author: VIEWER, body: 'My thread', createdAt: '2026-09-30T19:00:00Z' }],
          currentUser: VIEWER,
          onResolveThread: vi.fn(),
          onSaveEdit: vi.fn(),
          onDelete: vi.fn(),
          onSubmit: vi.fn(),
        }),
      ]),
    })
    mount(Host, { attachTo: document.body })
    await settle()
    await relayout(10)
    commentMoreMenuTrigger(threadSurface('mine'))!.click()
    await settle()
    expect(menuRows()).toEqual(['Mark as resolved', 'Reply', 'Copy comment link', 'Edit', 'Delete'])
    expect(document.querySelectorAll('.astryx-dropdown-menu [role="separator"]')).toHaveLength(1)
  })

  it('opens one reaction picker, from the visible Add reaction and not its measuring copy', async () => {
    mountThread(false, { extra: { onReact: vi.fn() } })
    await settle()
    await relayout(200)
    visibleCommentAction(threadSurface('open'), 'react')!.click()
    await settle()
    expect(document.querySelectorAll('[data-reaction-picker]')).toHaveLength(1)
  })

  it('hands focus to the more menu trigger when Reopen collapses into it', async () => {
    mountThread(false)
    await settle()
    await relayout(70)
    const surface = threadSurface('open')
    const resolve = visibleCommentAction(surface, 'resolve')!
    resolve.focus()
    resolve.click()
    await settle()
    // Reopen is wider than Mark as resolved, so the next measurement collapses it.
    await relayout(70)
    expect(visibleCommentAction(surface, 'reopen')).toBeNull()
    const more = commentMoreMenuTrigger(surface)
    expect(more).not.toBeNull()
    expect(document.activeElement).toBe(more)
    expect(more!.getAttribute('aria-expanded')).toBe('false')
  })

  it('hands focus to Mark as resolved after Reopen is picked from the more menu and the menu empties', async () => {
    // Reopen, Reply and Copy link start in the more menu; reopening frees the header's room.
    mountThread(true, {
      onReopen: () => {
        layout.row = 200
      },
    })
    await settle()
    await relayout(70)
    const surface = threadSurface('open')
    const more = commentMoreMenuTrigger(surface)!
    more.click()
    await settle()
    menuRow('Reopen').click()
    await settle()
    await relayout(200)
    expect(surface.querySelector('[data-comment-more-menu]')).toBeNull()
    expect(document.activeElement).toBe(visibleCommentAction(surface, 'resolve'))
  })

  it('returns focus to the more menu trigger when the menu stays after a pick', async () => {
    mountThread(true)
    await settle()
    await relayout(70)
    const surface = threadSurface('open')
    const more = commentMoreMenuTrigger(surface)!
    more.click()
    await settle()
    menuRow('Reopen').click()
    await settle()
    // Mark as resolved and Reply fit back in the header; Copy link keeps the menu.
    await relayout(70)
    expect(visibleCommentAction(surface, 'resolve')).not.toBeNull()
    expect(commentMoreMenuTrigger(surface)).toBe(more)
    expect(document.activeElement).toBe(more)
  })

  it('moves no focus when the resolve control did not have focus', async () => {
    const isResolved = mountThread(false)
    await settle()
    await relayout(70)
    const outside = document.createElement('button')
    document.body.append(outside)
    outside.focus()
    isResolved.value = true
    await settle()
    await relayout(70)
    expect(document.activeElement).toBe(outside)
  })
})
