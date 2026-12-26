import type { LexicalEditor } from 'lexical'
import { $createTableNodeWithDimensions, $createTableSelection, $isTableCellNode, $isTableNode, $isTableRowNode } from '@lexical/table'
import { mount } from '@vue/test-utils'
import { $createParagraphNode, $createTextNode, $getRoot, $setSelection } from 'lexical'
import { afterEach, describe, expect, it } from 'vitest'
import { Fragment, h, nextTick } from 'vue'
import RichTextEditor from './RichTextEditor.vue'
import RichTextEditorSelectionToolbar from './RichTextEditorSelectionToolbar.vue'

const mounted: Array<{ unmount: () => void }> = []

async function settle(): Promise<void> {
  await new Promise(resolve => setTimeout(resolve, 25))
  await nextTick()
  await nextTick()
}

function mountEditor(props: Record<string, unknown> = {}, plugins?: Record<string, unknown>) {
  const wrapper = mount(RichTextEditor, {
    props: {
      label: 'Notes',
      plugins: (plugins ?? { selection: h(RichTextEditorSelectionToolbar) }) as Record<string, never>,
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

function toolbar(): HTMLElement | null {
  return document.body.querySelector<HTMLElement>('[role="toolbar"][aria-label="Selected text"]')
}

async function seedAndSelect(editor: LexicalEditor, text: string, start: number, end: number): Promise<void> {
  await new Promise<void>(resolve => editor.update(() => {
    const node = $createTextNode(text)
    $getRoot().clear().append($createParagraphNode().append(node))
    node.select(start, end)
  }, { onUpdate: resolve }))
  editor.getRootElement()?.focus()
  await settle()
}

afterEach(() => {
  for (const wrapper of mounted.splice(0))
    wrapper.unmount()
  document.body.innerHTML = ''
})

describe('richTextEditorSelectionToolbar', () => {
  it('stays hidden for collapsed, whitespace-only, read-only, and disabled selections', async () => {
    const wrapper = mountEditor()
    await settle()
    const editor = editorOf(wrapper)
    await seedAndSelect(editor, 'hello   world', 2, 2)
    expect(toolbar()).toBeNull()

    await seedAndSelect(editor, 'hello   world', 5, 8)
    expect(toolbar()).toBeNull()

    const ro = mountEditor({ isReadOnly: true })
    await settle()
    await seedAndSelect(editorOf(ro), 'hello world', 0, 5)
    expect(toolbar()).toBeNull()

    const dis = mountEditor({ isDisabled: true })
    await settle()
    await seedAndSelect(editorOf(dis), 'hello world', 0, 5)
    expect(toolbar()).toBeNull()
  })

  it('shows beside a non-collapsed text selection without taking focus and toggles formats', async () => {
    const wrapper = mountEditor()
    await settle()
    const editor = editorOf(wrapper)
    await seedAndSelect(editor, 'hello world', 0, 5)

    const bar = toolbar()
    expect(bar).not.toBeNull()
    expect(document.activeElement).toBe(editor.getRootElement())

    const boldBtn = bar!.querySelector<HTMLButtonElement>('button[aria-label="Bold"]')!
    expect(boldBtn.getAttribute('aria-pressed')).toBe('false')
    boldBtn.dispatchEvent(new MouseEvent('mousedown', { bubbles: true, cancelable: true }))
    boldBtn.click()
    await settle()
    expect(bar!.querySelector<HTMLButtonElement>('button[aria-label="Bold"]')?.getAttribute('aria-pressed')).toBe('true')
    expect(wrapper.find('[role="textbox"] strong').text()).toBe('hello')
  })

  it('hides Link for table selections', async () => {
    const wrapper = mountEditor()
    await settle()
    const editor = editorOf(wrapper)
    await new Promise<void>(resolve => editor.update(() => {
      const table = $createTableNodeWithDimensions(2, 2, true)
      $getRoot().clear().append(table)
      const rows = table.getChildren().filter($isTableRowNode)
      const cells = rows.flatMap(r => r.getChildren().filter($isTableCellNode))
      const sel = $createTableSelection()
      sel.set(table.getKey(), cells[0]!.getKey(), cells[3]!.getKey())
      $setSelection(sel)
      expect($isTableNode(table)).toBe(true)
    }, { onUpdate: resolve }))
    editor.getRootElement()?.focus()
    await settle()

    const bar = toolbar()
    expect(bar).not.toBeNull()
    expect(bar!.querySelector('button[aria-label="Link"]')).toBeNull()
  })

  it('hides Link and leaves Cmd/Ctrl+K alone when built-in link plugin is turned off', async () => {
    const wrapper = mountEditor({}, {
      link: h(Fragment),
      selection: h(RichTextEditorSelectionToolbar),
    })
    await settle()
    const editor = editorOf(wrapper)
    await seedAndSelect(editor, 'hello world', 0, 5)

    const bar = toolbar()
    expect(bar).not.toBeNull()
    expect(bar!.querySelector('button[aria-label="Link"]')).toBeNull()

    const isApple = typeof navigator !== 'undefined' && /Mac|iPhone|iPad|iPod/i.test(navigator.platform)
    editor.getRootElement()!.dispatchEvent(new KeyboardEvent('keydown', {
      key: 'k',
      ctrlKey: !isApple,
      metaKey: isApple,
      bubbles: true,
      cancelable: true,
    }))
    await settle()
    expect(document.body.querySelector('[role="dialog"]')).toBeNull()
  })

  it('opens LinkPopover on Cmd/Ctrl+K when no top toolbar claims it, and handles Alt+F10 / Escape', async () => {
    const wrapper = mountEditor()
    await settle()
    const editor = editorOf(wrapper)
    await seedAndSelect(editor, 'hello world', 0, 5)

    // Alt+F10 enters toolbar, Escape returns focus to editor with selection kept.
    editor.getRootElement()!.dispatchEvent(new KeyboardEvent('keydown', { key: 'F10', altKey: true, bubbles: true, cancelable: true }))
    await settle()
    expect(toolbar()?.contains(document.activeElement)).toBe(true)

    document.activeElement!.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true }))
    await settle()
    expect(document.activeElement).toBe(editor.getRootElement())

    // Cmd/Ctrl+K opens link popover from selection toolbar.
    const isApple = typeof navigator !== 'undefined' && /Mac|iPhone|iPad|iPod/i.test(navigator.platform)
    editor.getRootElement()!.dispatchEvent(new KeyboardEvent('keydown', {
      key: 'k',
      ctrlKey: !isApple,
      metaKey: isApple,
      bubbles: true,
      cancelable: true,
    }))
    await settle()
    expect(document.body.querySelector('[role="dialog"]')).not.toBeNull()
  })

  it('creates a link from its Link button and respects hasNewTabLinks: false', async () => {
    const { $isLinkNode } = await import('@lexical/link')
    const wrapper = mountEditor({}, {
      selection: h(RichTextEditorSelectionToolbar, { hasNewTabLinks: false }),
    })
    await settle()
    const editor = editorOf(wrapper)
    await seedAndSelect(editor, 'hello world', 0, 5)

    toolbar()!.querySelector<HTMLButtonElement>('button[aria-label="Link"]')!.click()
    await settle()
    const dialog = document.body.querySelector('[role="dialog"]')!
    const input = dialog.querySelector<HTMLInputElement>('input')!
    input.value = 'https://astryx.dev'
    input.dispatchEvent(new Event('input', { bubbles: true }))
    await nextTick()
    dialog.querySelector<HTMLButtonElement>('button[aria-label="Add link"]')!.click()
    await settle()

    const linkData = editor.getEditorState().read(() => {
      const node = $getRoot().getAllTextNodes().find(n => n.getTextContent() === 'hello')?.getParent()
      return $isLinkNode(node) ? { url: node.getURL(), target: node.getTarget() } : null
    })
    expect(linkData).toEqual({ url: 'https://astryx.dev/', target: null })
    expect(wrapper.get('[role="textbox"] a').attributes('target')).toBeUndefined()
  })

  it('leaves Cmd/Ctrl+K to RichTextEditorToolbar when both are mounted', async () => {
    const { default: RichTextEditorToolbar } = await import('./RichTextEditorToolbar.vue')
    const wrapper = mount(RichTextEditor, {
      props: {
        label: 'Notes',
        plugins: { selection: h(RichTextEditorSelectionToolbar) },
      },
      slots: {
        toolbar: () => h(RichTextEditorToolbar),
      },
      attachTo: document.body,
    })
    mounted.push(wrapper)
    await settle()
    const editor = editorOf(wrapper)
    await seedAndSelect(editor, 'hello world', 0, 5)

    const isApple = typeof navigator !== 'undefined' && /Mac|iPhone|iPad|iPod/i.test(navigator.platform)
    editor.getRootElement()!.dispatchEvent(new KeyboardEvent('keydown', {
      key: 'k',
      ctrlKey: !isApple,
      metaKey: isApple,
      bubbles: true,
      cancelable: true,
    }))
    await settle()
    expect(document.body.querySelectorAll('[role="dialog"]')).toHaveLength(1)
  })

  it('shows Link as not pressed when the selection sits inside an unlinked AutoLinkNode', async () => {
    const { $createAutoLinkNode } = await import('@lexical/link')
    const wrapper = mountEditor()
    await settle()
    const editor = editorOf(wrapper)
    await new Promise<void>(resolve => editor.update(() => {
      const auto = $createAutoLinkNode('https://example.com')
      auto.setIsUnlinked(true)
      const text = $createTextNode('example.com')
      auto.append(text)
      $getRoot().clear().append($createParagraphNode().append(auto))
      text.select(0, 7)
    }, { onUpdate: resolve }))
    editor.getRootElement()?.focus()
    await settle()

    expect(toolbar()?.querySelector('button[aria-label="Link"]')?.getAttribute('aria-pressed')).toBe('false')
  })

  it('restores the non-collapsed Lexical selection text on Escape after Alt+F10', async () => {
    const { $getSelection } = await import('lexical')
    const wrapper = mountEditor()
    await settle()
    const editor = editorOf(wrapper)
    await seedAndSelect(editor, 'hello world', 0, 5)

    editor.getRootElement()!.dispatchEvent(new KeyboardEvent('keydown', { key: 'F10', altKey: true, bubbles: true, cancelable: true }))
    await settle()
    expect(toolbar()?.contains(document.activeElement)).toBe(true)

    document.activeElement!.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true }))
    await settle()
    expect(document.activeElement).toBe(editor.getRootElement())
    const selectedText = editor.getEditorState().read(() => $getSelection()?.getTextContent() ?? '')
    expect(selectedText).toBe('hello')
  })

  it('formats cells when clicking Bold on a multi-cell table selection', async () => {
    const wrapper = mountEditor()
    await settle()
    const editor = editorOf(wrapper)
    await new Promise<void>(resolve => editor.update(() => {
      const table = $createTableNodeWithDimensions(2, 2, true)
      const rows = table.getChildren().filter($isTableRowNode)
      const cells = rows.flatMap(r => r.getChildren().filter($isTableCellNode))
      cells[0]!.getFirstChild()?.remove()
      cells[0]!.append($createParagraphNode().append($createTextNode('A1')))
      cells[1]!.getFirstChild()?.remove()
      cells[1]!.append($createParagraphNode().append($createTextNode('B1')))
      $getRoot().clear().append(table)
      const sel = $createTableSelection()
      sel.set(table.getKey(), cells[0]!.getKey(), cells[1]!.getKey())
      $setSelection(sel)
    }, { onUpdate: resolve }))
    editor.getRootElement()?.focus()
    await settle()

    const boldBtn = toolbar()!.querySelector<HTMLButtonElement>('button[aria-label="Bold"]')!
    boldBtn.dispatchEvent(new MouseEvent('mousedown', { bubbles: true, cancelable: true }))
    boldBtn.click()
    await settle()

    const boldTexts = wrapper.findAll('[role="textbox"] strong').map(el => el.text())
    expect(boldTexts).toContain('A1')
    expect(boldTexts).toContain('B1')
  })

  it('forwards data-* and class attributes to the rendered Toolbar', async () => {
    const wrapper = mountEditor({}, {
      selection: h(RichTextEditorSelectionToolbar, {
        'class': 'custom-selection-bar',
        'data-testid': 'selection-bar',
      }),
    })
    await settle()
    await seedAndSelect(editorOf(wrapper), 'hello world', 0, 5)

    const section = document.body.querySelector('.custom-selection-bar')
    expect(section).not.toBeNull()
    expect(section?.getAttribute('data-testid')).toBe('selection-bar')
  })
})
