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
})
