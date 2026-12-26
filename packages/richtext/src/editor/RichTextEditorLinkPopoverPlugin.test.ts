import type { LexicalEditor } from 'lexical'
import { $createLinkNode, $isLinkNode } from '@lexical/link'
import { mount } from '@vue/test-utils'
import { $createParagraphNode, $createTextNode, $getRoot, UNDO_COMMAND } from 'lexical'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { h, nextTick } from 'vue'
import * as publicEntry from '../index.js'
import RichTextEditor from './RichTextEditor.vue'
import RichTextEditorLinkPopoverPlugin from './RichTextEditorLinkPopoverPlugin.vue'

const mounted: Array<{ unmount: () => void }> = []

async function settle(): Promise<void> {
  await new Promise(resolve => setTimeout(resolve, 25))
  await nextTick()
  await nextTick()
}

function mountEditor(props: Record<string, unknown> = {}, withPlugin = true) {
  const wrapper = mount(RichTextEditor, {
    props: {
      label: 'Notes',
      ...(withPlugin ? { plugins: { linkPopover: h(RichTextEditorLinkPopoverPlugin, props) } } : {}),
      ...props,
    },
    attachTo: document.body,
  })
  mounted.push(wrapper)
  return wrapper
}

function editorOf(wrapper: ReturnType<typeof mountEditor>): LexicalEditor {
  return (wrapper.vm as unknown as { getEditor: () => LexicalEditor }).getEditor()
}

async function seedLink(editor: LexicalEditor, url: string, text = 'Docs'): Promise<void> {
  await new Promise<void>(resolve => editor.update(() => {
    const link = $createLinkNode(url, { target: '_blank', rel: 'noopener noreferrer' })
    const textNode = $createTextNode(text)
    link.append(textNode)
    $getRoot().clear().append($createParagraphNode().append(link))
    textNode.select(1, 1)
  }, { onUpdate: resolve }))
  editor.getRootElement()?.focus()
  await settle()
}

function popover(): HTMLElement | null {
  return document.body.querySelector<HTMLElement>('[role="group"][aria-label="Link"]')
}

afterEach(() => {
  for (const wrapper of mounted.splice(0))
    wrapper.unmount()
  document.body.innerHTML = ''
  vi.restoreAllMocks()
})

describe('richTextEditorLinkPopoverPlugin', () => {
  it('does not export internal isOpenableUrl from the package entry', () => {
    expect('isOpenableUrl' in publicEntry).toBe(false)
  })

  it('shows link details with displayUrl, opens safe URLs on Cmd/Ctrl+Click and Open button', async () => {
    const openSpy = vi.spyOn(window, 'open').mockReturnValue(null)
    const wrapper = mountEditor()
    await settle()
    const editor = editorOf(wrapper)
    await seedLink(editor, 'https://example.com/docs/')

    const card = popover()
    expect(card).not.toBeNull()
    expect(card?.getAttribute('aria-keyshortcuts')).toBe('Alt+F10')
    const address = card!.querySelector('a')
    expect(address?.textContent?.trim()).toBe('example.com/docs')
    expect(address?.getAttribute('href')).toBe('https://example.com/docs/')

    const openBtn = card!.querySelector<HTMLButtonElement>('button[aria-label="Open in new tab"]')
    expect(openBtn).not.toBeNull()
    openBtn!.click()
    expect(openSpy).toHaveBeenCalledWith('https://example.com/docs/', '_blank', 'noopener,noreferrer')

    openSpy.mockClear()
    const linkEl = wrapper.get('[role="textbox"] a').element
    linkEl.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true, ctrlKey: true, metaKey: true }))
    expect(openSpy).toHaveBeenCalledWith('https://example.com/docs/', '_blank', 'noopener,noreferrer')
  })

  it('renders non-openable URLs (relative / #anchor) as plain text without an open button', async () => {
    const openSpy = vi.spyOn(window, 'open').mockReturnValue(null)
    const wrapper = mountEditor()
    await settle()
    const editor = editorOf(wrapper)
    await seedLink(editor, '#section-1', 'Jump')

    const card = popover()
    expect(card).not.toBeNull()
    expect(card!.querySelector('a')).toBeNull()
    expect(card!.querySelector('button[aria-label="Open in new tab"]')).toBeNull()
    expect(card!.textContent).toContain('#section-1')

    wrapper.get('[role="textbox"] a').element.dispatchEvent(
      new MouseEvent('click', { bubbles: true, cancelable: true, ctrlKey: true, metaKey: true }),
    )
    expect(openSpy).not.toHaveBeenCalled()
  })

  it('stays hidden in read-only and disabled editors', async () => {
    const ro = mountEditor({ isReadOnly: true })
    await settle()
    await seedLink(editorOf(ro), 'https://example.com')
    expect(popover()).toBeNull()

    const dis = mountEditor({ isDisabled: true })
    await settle()
    await seedLink(editorOf(dis), 'https://example.com')
    expect(popover()).toBeNull()
  })

  it('edits URL via Edit button, respects hasNewTabLinks, removes on empty submit, and supports one undo step', async () => {
    const wrapper = mountEditor({ hasNewTabLinks: false })
    await settle()
    const editor = editorOf(wrapper)
    await seedLink(editor, 'https://example.com', 'Site')

    popover()!.querySelector<HTMLButtonElement>('button[aria-label="Edit link"]')!.click()
    await settle()
    const input = popover()!.querySelector<HTMLInputElement>('input')!
    expect(popover()!.hasAttribute('data-editing')).toBe(true)
    input.value = 'https://astryx.dev'
    input.dispatchEvent(new Event('input', { bubbles: true }))
    await nextTick()
    popover()!.querySelector<HTMLButtonElement>('button[aria-label="Update link"]')!.click()
    await settle()

    const updated = editor.getEditorState().read(() => {
      const node = $getRoot().getAllTextNodes()[0]?.getParent()
      return $isLinkNode(node) ? { url: node.getURL(), target: node.getTarget(), rel: node.getRel() } : null
    })
    expect(updated).toEqual({ url: 'https://astryx.dev/', target: null, rel: null })

    // Remove button unlinks and supports one undo step.
    popover()!.querySelector<HTMLButtonElement>('button[aria-label="Remove link"]')!.click()
    await settle()
    expect(wrapper.find('[role="textbox"] a').exists()).toBe(false)
    expect(wrapper.get('[role="textbox"]').text()).toContain('Site')
    editor.dispatchCommand(UNDO_COMMAND, undefined)
    await settle()
    expect(wrapper.find('[role="textbox"] a').exists()).toBe(true)

    // Submitting empty URL removes link keeping words.
    await seedLink(editor, 'https://example.org', 'Keep')
    popover()!.querySelector<HTMLButtonElement>('button[aria-label="Edit link"]')!.click()
    await settle()
    const editInput = popover()!.querySelector<HTMLInputElement>('input')!
    editInput.value = '   '
    editInput.dispatchEvent(new Event('input', { bubbles: true }))
    await nextTick()
    popover()!.querySelector<HTMLButtonElement>('button[aria-label="Update link"]')!.click()
    await settle()
    expect(wrapper.find('[role="textbox"] a').exists()).toBe(false)
    expect(wrapper.get('[role="textbox"]').text()).toContain('Keep')
  })

  it('supports Alt+F10 entry and Escape dismissal that suppresses reopening for the same visit', async () => {
    const wrapper = mountEditor()
    await settle()
    const editor = editorOf(wrapper)
    await seedLink(editor, 'https://example.com', 'Docs')

    const root = editor.getRootElement()!
    root.dispatchEvent(new KeyboardEvent('keydown', { key: 'F10', altKey: true, bubbles: true, cancelable: true }))
    await settle()
    const address = popover()!.querySelector('a')!
    expect(document.activeElement).toBe(address)

    // 键盘聚焦链接地址会打开它的 Tooltip（更高一层关闭栈）：第一次 Escape 先关 Tooltip，第二次才关卡片。
    address.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true }))
    await settle()
    expect(popover()).not.toBeNull()

    address.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true }))
    await settle()
    expect(popover()).toBeNull()
    expect(root.contains(document.activeElement)).toBe(true)

    // Moving caret outside and back reopens it.
    await new Promise<void>(resolve => editor.update(() => {
      const p = $getRoot().getFirstChild()!
      const plain = $createTextNode(' tail')
      if ('append' in p)
        (p as ReturnType<typeof $createParagraphNode>).append(plain)
      plain.select(2, 2)
    }, { onUpdate: resolve }))
    await settle()
    await new Promise<void>(resolve => editor.update(() => {
      $getRoot().getAllTextNodes()[0]?.select(1, 1)
    }, { onUpdate: resolve }))
    await settle()
    expect(popover()).not.toBeNull()
  })

  it('opens edit mode on Cmd/Ctrl+K and ends edit mode when focus leaves', async () => {
    const wrapper = mountEditor()
    await settle()
    const editor = editorOf(wrapper)
    await seedLink(editor, 'https://example.com', 'Docs')

    const isApple = typeof navigator !== 'undefined' && /Mac|iPhone|iPad|iPod/i.test(navigator.platform)
    editor.getRootElement()!.dispatchEvent(new KeyboardEvent('keydown', {
      key: 'k',
      ctrlKey: !isApple,
      metaKey: isApple,
      bubbles: true,
      cancelable: true,
    }))
    await settle()
    expect(popover()?.hasAttribute('data-editing')).toBe(true)

    const outside = document.createElement('button')
    document.body.append(outside)
    outside.focus()
    await settle()
    expect(popover()).toBeNull()
    outside.remove()
  })

  it('refuses an unsafe URL in edit mode, keeps focus in the field, and leaves the stored URL intact', async () => {
    const wrapper = mountEditor()
    await settle()
    const editor = editorOf(wrapper)
    await seedLink(editor, 'https://example.com', 'Docs')

    popover()!.querySelector<HTMLButtonElement>('button[aria-label="Edit link"]')!.click()
    await settle()
    const input = popover()!.querySelector<HTMLInputElement>('input')!
    input.value = 'javascript:alert(1)'
    input.dispatchEvent(new Event('input', { bubbles: true }))
    await nextTick()
    popover()!.querySelector<HTMLButtonElement>('button[aria-label="Update link"]')!.click()
    await settle()

    expect(popover()?.hasAttribute('data-editing')).toBe(true)
    expect(popover()?.textContent).toContain('Enter a valid http, https, mailto, or tel URL.')
    expect(document.activeElement).toBe(input)
    const storedUrl = editor.getEditorState().read(() => {
      const node = $getRoot().getAllTextNodes()[0]?.getParent()
      return $isLinkNode(node) ? node.getURL() : null
    })
    expect(storedUrl).toBe('https://example.com')
  })

  it('stays hidden for range selections, plain text caret, and ignores plain clicks and hover', async () => {
    const openSpy = vi.spyOn(window, 'open').mockReturnValue(null)
    const wrapper = mountEditor()
    await settle()
    const editor = editorOf(wrapper)
    await new Promise<void>(resolve => editor.update(() => {
      const link = $createLinkNode('https://example.com')
      const linkText = $createTextNode('Docs')
      link.append(linkText)
      const plain = $createTextNode(' plain')
      $getRoot().clear().append($createParagraphNode().append(link, plain))
      plain.select(2, 2)
    }, { onUpdate: resolve }))
    editor.getRootElement()?.focus()
    await settle()

    expect(popover()).toBeNull()
    const linkEl = wrapper.get('[role="textbox"] a').element
    linkEl.dispatchEvent(new MouseEvent('pointerenter', { bubbles: true }))
    linkEl.dispatchEvent(new MouseEvent('mouseover', { bubbles: true }))
    await settle()
    expect(popover()).toBeNull()

    linkEl.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true }))
    expect(openSpy).not.toHaveBeenCalled()

    await new Promise<void>(resolve => editor.update(() => {
      const firstText = $getRoot().getAllTextNodes()[0]!
      firstText.select(0, 3)
    }, { onUpdate: resolve }))
    await settle()
    expect(popover()).toBeNull()
  })

  it('anchors directly to the link element inside a horizontally scrollable table container', async () => {
    const { caretLineBox } = await import('./linkPopoverHelpers.js')
    const wrapper = mountEditor()
    await settle()
    const editor = editorOf(wrapper)
    const linkKey = await new Promise<string>(resolve => editor.update(() => {
      const scroller = $createParagraphNode()
      const link = $createLinkNode('https://example.com/table')
      const textNode = $createTextNode('CellLink')
      link.append(textNode)
      scroller.append(link)
      $getRoot().clear().append(scroller)
      textNode.select(1, 1)
      resolve(link.getKey())
    }, { onUpdate: () => {} }))
    await settle()

    const linkEl = editor.getElementByKey(linkKey)!
    const scrollParent = linkEl.parentElement!
    scrollParent.style.overflowX = 'auto'
    expect(caretLineBox(editor, linkKey)).toBe(linkEl)
  })

  it('forwards base attributes (class / data-*) to the popover surface while keeping role and label', async () => {
    const wrapper = mount(RichTextEditor, {
      props: {
        label: 'Notes',
        plugins: {
          linkPopover: h(RichTextEditorLinkPopoverPlugin, {
            'class': 'custom-link-card',
            'data-testid': 'link-card',
            'role': 'dialog',
            'aria-label': 'Override',
          }),
        },
      },
      attachTo: document.body,
    })
    mounted.push(wrapper)
    await settle()
    await seedLink(editorOf(wrapper), 'https://example.com', 'Docs')

    const card = popover()
    expect(card).not.toBeNull()
    expect(card?.classList.contains('custom-link-card')).toBe(true)
    expect(card?.getAttribute('data-testid')).toBe('link-card')
    expect(card?.getAttribute('role')).toBe('group')
    expect(card?.getAttribute('aria-label')).toBe('Link')
  })
})
