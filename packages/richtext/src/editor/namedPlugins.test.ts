import type { LexicalEditor } from 'lexical'
import { mount } from '@vue/test-utils'
import { $createParagraphNode, $createTextNode, $getRoot, $getSelection, $isRangeSelection, CAN_REDO_COMMAND, CAN_UNDO_COMMAND } from 'lexical'
import { afterEach, describe, expect, it } from 'vitest'
import { defineComponent, Fragment, h, nextTick } from 'vue'
import { useLexicalEditor } from './context.js'
import { RichTextEditorTablePlugin } from './plugins/index.js'
import RichTextEditor from './RichTextEditor.vue'
import RichTextEditorToolbar from './RichTextEditorToolbar.vue'
import RichTextView from './RichTextView.vue'

const mounted: Array<{ unmount: () => void }> = []
afterEach(() => {
  for (const wrapper of mounted.splice(0))
    wrapper.unmount()
  document.body.innerHTML = ''
})

describe('named plugins', () => {
  it('turns off markdown shortcuts with an empty fragment entry and keeps built-in for null/false', async () => {
    const typeHeadingShortcut = async (wrapper: ReturnType<typeof mount>) => {
      const editor = (wrapper.vm as unknown as { getEditor: () => LexicalEditor }).getEditor()
      await new Promise<void>(resolve => editor.update(() => {
        const text = $createTextNode('#')
        $getRoot().clear().append($createParagraphNode().append(text))
        text.select(1, 1)
      }, { onUpdate: resolve }))
      await new Promise<void>(resolve => editor.update(() => {
        const sel = $getSelection()
        if ($isRangeSelection(sel))
          sel.insertText(' ')
      }, { onUpdate: resolve }))
      await new Promise(resolve => setTimeout(resolve, 20))
    }

    const disabled = mount(RichTextEditor, {
      props: { label: 'Notes', plugins: { markdownShortcuts: h(Fragment) } },
      attachTo: document.body,
    })
    mounted.push(disabled)
    await nextTick()
    await typeHeadingShortcut(disabled)
    expect(disabled.find('h1').exists()).toBe(false)

    const kept = mount(RichTextEditor, {
      props: { label: 'Notes', plugins: { markdownShortcuts: null } },
      attachTo: document.body,
    })
    mounted.push(kept)
    await nextTick()
    await typeHeadingShortcut(kept)
    expect(kept.find('h1').exists()).toBe(true)
  })

  it('resets undo/redo availability when replacing the history plugin slot', async () => {
    let canUndo = false
    let canRedo = false
    const Probe = defineComponent({
      setup() {
        const editor = useLexicalEditor()
        editor.registerCommand(CAN_UNDO_COMMAND, (v) => {
          canUndo = v
          return false
        }, 4)
        editor.registerCommand(CAN_REDO_COMMAND, (v) => {
          canRedo = v
          return false
        }, 4)
        return () => null
      },
    })
    const CustomHistory = defineComponent({
      setup() {
        return () => null
      },
    })

    const wrapper = mount(RichTextEditor, {
      props: { label: 'Notes' },
      slots: {
        toolbar: () => h(RichTextEditorToolbar),
        default: () => h(Probe),
      },
      attachTo: document.body,
    })
    mounted.push(wrapper)
    await nextTick()

    const editor = (wrapper.vm as unknown as { getEditor: () => LexicalEditor }).getEditor()
    await new Promise<void>(resolve => editor.update(() => {
      $getRoot().clear().append($createParagraphNode().append($createTextNode('first')))
    }, { onUpdate: resolve }))
    await new Promise(resolve => setTimeout(resolve, 350))
    expect(canUndo).toBe(true)

    await wrapper.setProps({ plugins: { history: h(CustomHistory) } })
    await nextTick()
    expect(canUndo).toBe(false)
    expect(canRedo).toBe(false)
  })

  it('renders extra named plugins in key order and supports RichTextEditorTablePlugin on RichTextView', async () => {
    const order: string[] = []
    const makeTracker = (id: string) => defineComponent({
      setup() {
        order.push(id)
        return () => null
      },
    })

    const wrapper = mount(RichTextEditor, {
      props: {
        label: 'Notes',
        plugins: {
          first: h(makeTracker('first')),
          second: h(makeTracker('second')),
          table: h(RichTextEditorTablePlugin, { hasCellMerge: true }),
        },
      },
      attachTo: document.body,
    })
    mounted.push(wrapper)
    await nextTick()
    expect(order).toEqual(['first', 'second'])

    const viewOrder: string[] = []
    const view = mount(RichTextView, {
      props: {
        value: JSON.stringify({
          root: {
            type: 'root',
            version: 1,
            direction: null,
            format: '',
            indent: 0,
            children: [{
              type: 'paragraph',
              version: 1,
              direction: null,
              format: '',
              indent: 0,
              children: [],
            }],
          },
        }),
        plugins: {
          table: h(RichTextEditorTablePlugin, { hasCellMerge: true }),
          extra: h(defineComponent({
            setup() {
              viewOrder.push('extra')
              return () => null
            },
          })),
        },
      },
      attachTo: document.body,
    })
    mounted.push(view)
    await nextTick()
    await nextTick()
    expect(viewOrder).toEqual(['extra'])
  })
})
