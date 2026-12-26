import type { LexicalEditor } from 'lexical'
import { createCodeLanguage } from '@astryx-vue/core'
import { createLinkMatcherWithRegExp } from '@lexical/link'
import { mount } from '@vue/test-utils'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { h, nextTick } from 'vue'
import { markdownToEditorStateJSON } from '../../markdownSerializers.js'
import RichTextEditor from '../RichTextEditor.vue'
import { DEFAULT_LINK_MATCHERS } from './autoLink.js'
import { RichTextEditorAutoLinkPlugin } from './RichTextEditorAutoLinkPlugin.js'

const mounted: Array<{ unmount: () => void }> = []
function mountEditor(markdown: string, props: Record<string, unknown> = {}, slots: Record<string, () => unknown> = {}) {
  const wrapper = mount(RichTextEditor, {
    props: { label: 'Notes', defaultValue: markdownToEditorStateJSON(markdown), ...props },
    slots,
    attachTo: document.body,
  })
  mounted.push(wrapper)
  return wrapper
}

/**
 * 叠加层靠 requestAnimationFrame 量位置，量完再让 Vue 刷新。
 * 用真的 rAF 等一小会儿：换成同步的假实现，会在根元素挂上之前就量，量到的是空的。
 */
async function settle(): Promise<void> {
  await new Promise(resolve => setTimeout(resolve, 40))
  await nextTick()
  await nextTick()
}

afterEach(() => {
  for (const wrapper of mounted.splice(0))
    wrapper.unmount()
  document.body.innerHTML = ''
  vi.unstubAllGlobals()
})

const editorOf = (wrapper: ReturnType<typeof mountEditor>): LexicalEditor => (wrapper.vm as unknown as { getEditor: () => LexicalEditor }).getEditor()
const markdownOf = (wrapper: ReturnType<typeof mountEditor>): string => (wrapper.vm as unknown as { getMarkdown: () => string }).getMarkdown()

describe('task checkboxes', () => {
  it('draws one real checkbox beside each task item and none beside plain items', async () => {
    const wrapper = mountEditor('- [ ] open\n- [x] done\n- plain\n')
    await settle()
    const boxes = wrapper.findAll('[data-richtext-task-checkbox] input[type="checkbox"]')
    expect(boxes).toHaveLength(2)
    expect((boxes[0]!.element as HTMLInputElement).checked).toBe(false)
    expect((boxes[1]!.element as HTMLInputElement).checked).toBe(true)
  })

  it('names each checkbox from its item text', async () => {
    const wrapper = mountEditor('- [ ] buy milk\n')
    await settle()
    const box = wrapper.get('[data-richtext-task-checkbox] input')
    expect(box.attributes('aria-labelledby')).toBeDefined()
    const name = box.attributes('aria-labelledby')!.split(' ').map(id => document.getElementById(id)?.textContent ?? '').join(' ')
    expect(name).toContain('buy milk')
  })

  it('marks task items for the theme and lets each item own its checkbox', async () => {
    const wrapper = mountEditor('- [ ] one\n- plain\n')
    await settle()
    const items = wrapper.findAll('[role="textbox"] li')
    expect(items[0]!.element.hasAttribute('data-richtext-task')).toBe(true)
    expect(items[0]!.attributes('aria-owns')).toBe(wrapper.get('[data-richtext-task-checkbox]').attributes('id'))
    expect(items[1]!.element.hasAttribute('data-richtext-task')).toBe(false)
    expect(items[1]!.attributes('aria-owns')).toBeUndefined()
  })

  it('writes the change back to the document when a checkbox is clicked', async () => {
    const wrapper = mountEditor('- [ ] open\n')
    await settle()
    await wrapper.get('[data-richtext-task-checkbox] input').trigger('click')
    await settle()
    expect(markdownOf(wrapper).trim()).toBe('- [x] open')
  })

  it('takes the checkboxes out of the tab order', async () => {
    const wrapper = mountEditor('- [ ] open\n')
    await settle()
    expect(wrapper.get('[data-richtext-task-checkbox] input').attributes('tabindex')).toBe('-1')
  })

  it('does not change in a read-only editor', async () => {
    const wrapper = mountEditor('- [ ] open\n', { isReadOnly: true })
    await settle()
    await wrapper.get('[data-richtext-task-checkbox] input').trigger('click')
    await settle()
    expect(markdownOf(wrapper).trim()).toBe('- [ ] open')
  })

  it('follows edits: a new task item gets a checkbox, a removed one loses it', async () => {
    const wrapper = mountEditor('- [ ] one\n')
    await settle()
    expect(wrapper.findAll('[data-richtext-task-checkbox]')).toHaveLength(1)
    const editor = editorOf(wrapper)
    editor.setEditorState(editor.parseEditorState(markdownToEditorStateJSON('- [ ] one\n- [x] two\n')))
    await settle()
    expect(wrapper.findAll('[data-richtext-task-checkbox]')).toHaveLength(2)
    editor.setEditorState(editor.parseEditorState(markdownToEditorStateJSON('just text\n')))
    await settle()
    expect(wrapper.findAll('[data-richtext-task-checkbox]')).toHaveLength(0)
  })

  it('converts scaled viewport coordinates back to local CSS pixels', async () => {
    const wrapper = mountEditor('- [ ] one\n')
    await settle()
    const root = wrapper.get('[contenteditable]')
    const container = root.element.parentElement!
    const item = wrapper.get('[role="textbox"] li')

    // 模拟预览的 scale(0.5)：DOM 屏幕坐标只有本地 CSS 像素的一半。
    vi.spyOn(container, 'getBoundingClientRect').mockReturnValue(DOMRect.fromRect({ x: 0, y: 0, width: 200, height: 100 }))
    vi.spyOn(item.element, 'getBoundingClientRect').mockReturnValue(DOMRect.fromRect({ x: 0, y: 20, width: 200, height: 20 }))
    Object.defineProperty(container, 'offsetWidth', { value: 400, configurable: true })
    Object.defineProperty(container, 'offsetHeight', { value: 200, configurable: true })
    window.dispatchEvent(new Event('resize'))
    await settle()

    expect(wrapper.get('[data-richtext-task-checkbox]').attributes('style')).toContain('top: 40px')
  })
})

describe('code block header', () => {
  it('names the language and offers a copy button', async () => {
    const wrapper = mountEditor('```js\nconst a = 1\n```\n')
    await settle()
    const header = wrapper.get('[data-richtext-code-header]')
    expect(header.text()).toContain('js')
    expect(header.find('button[aria-label="Copy code"]').exists()).toBe(true)
  })

  it('writes the drawn header height on its code block, and takes it off for a block with no header', async () => {
    const wrapper = mountEditor('```js\nconst a = 1\n```\n\n```\nplain\n```\n')
    await settle()
    const [withHeader, withoutHeader] = wrapper.findAll('[data-lexical-editor] code, [data-lexical-editor] pre').map(node => node.element as HTMLElement)
    expect(withHeader!.style.getPropertyValue('--_richtext-code-header-block-size')).toMatch(/^\d+(\.\d+)?px$/)
    expect(withoutHeader!.style.getPropertyValue('--_richtext-code-header-block-size')).toBe('')
  })

  it('shows only the copy button, in the corner, for a block with no language', async () => {
    const wrapper = mountEditor('```\nplain\n```\n')
    await settle()
    const header = wrapper.get('[data-richtext-code-header]')
    expect(header.classes()).toContain('astryx-richtext-code-header--corner')
    expect(header.find('.astryx-richtext-code-header__title').exists()).toBe(false)
  })

  it('writes the block text to the clipboard when copy is pressed', async () => {
    const writeText = vi.fn().mockResolvedValue(undefined)
    vi.stubGlobal('navigator', { ...navigator, clipboard: { writeText } })
    const wrapper = mountEditor('```js\nconst a = 1\n```\n')
    await settle()
    await wrapper.get('[data-richtext-code-header] button').trigger('click')
    await settle()
    expect(writeText).toHaveBeenCalledWith('const a = 1')
  })

  it('shows the name of a listed language value that claims the fence word', async () => {
    const idl = createCodeLanguage({ name: 'Thrift IDL', identifiers: ['thrift'], tokenize: () => [] })
    const wrapper = mountEditor('```thrift\nstruct A {}\n```\n', { codeLanguages: [idl] })
    await settle()
    expect(wrapper.get('[data-richtext-code-header]').text()).toContain('Thrift IDL')
    await wrapper.setProps({ codeLanguages: undefined })
    await settle()
    expect(wrapper.get('[data-richtext-code-header]').text()).toContain('thrift')
    expect(wrapper.get('[data-richtext-code-header]').text()).not.toContain('Thrift IDL')
  })

  it('draws one header per code block', async () => {
    const wrapper = mountEditor('```js\none\n```\n\ntext\n\n```py\ntwo\n```\n')
    await settle()
    expect(wrapper.findAll('[data-richtext-code-header]')).toHaveLength(2)
  })
})

describe('auto link', () => {
  async function typeInto(wrapper: ReturnType<typeof mountEditor>, text: string): Promise<void> {
    const { $createParagraphNode, $createTextNode, $getRoot, $getSelection, $isRangeSelection } = await import('lexical')
    const editor = editorOf(wrapper)
    await new Promise<void>(resolve => editor.update(() => {
      const node = $createTextNode('')
      $getRoot().clear().append($createParagraphNode().append(node))
      node.select(0, 0)
    }, { onUpdate: resolve }))
    for (const character of text) {
      await new Promise<void>(resolve => editor.update(() => {
        const selection = $getSelection()
        if ($isRangeSelection(selection))
          selection.insertText(character)
      }, { onUpdate: resolve }))
    }
    await new Promise(resolve => setTimeout(resolve, 10))
  }

  it('links a typed URL and opens it in a new tab', async () => {
    const wrapper = mountEditor('', {}, { default: () => h(RichTextEditorAutoLinkPlugin) })
    await settle()
    await typeInto(wrapper, 'see https://example.com now')
    const anchor = wrapper.get('[role="textbox"] a')
    expect(anchor.attributes('href')).toBe('https://example.com/')
    expect(anchor.attributes('target')).toBe('_blank')
    expect(anchor.attributes('rel')).toBe('noopener noreferrer')
  })

  it('links an email address as mailto', async () => {
    const wrapper = mountEditor('', {}, { default: () => h(RichTextEditorAutoLinkPlugin) })
    await settle()
    await typeInto(wrapper, 'mail me@example.com now')
    expect(wrapper.get('[role="textbox"] a').attributes('href')).toBe('mailto:me@example.com')
  })

  it('does nothing without the plugin', async () => {
    const wrapper = mountEditor('')
    await settle()
    await typeInto(wrapper, 'see https://example.com now')
    expect(wrapper.find('[role="textbox"] a').exists()).toBe(false)
  })

  it('uses a custom matchers array instead of the URL and email defaults', async () => {
    const ticket = createLinkMatcherWithRegExp(/T\d+/, text => `https://tickets.example.com/${text}`)
    const wrapper = mountEditor('', {}, { default: () => h(RichTextEditorAutoLinkPlugin, { matchers: [ticket] }) })
    await settle()
    await typeInto(wrapper, 'see T42 and https://example.com now')
    const anchors = wrapper.findAll('[role="textbox"] a')
    expect(anchors.map(anchor => anchor.attributes('href'))).toEqual(['https://tickets.example.com/T42'])
    // 自定义匹配器生成的链接在本页打开，除非它自己给出 target。
    expect(anchors[0]!.attributes('target')).toBeUndefined()
  })

  it('keeps URL links when the defaults are spread into the matchers', async () => {
    const ticket = createLinkMatcherWithRegExp(/T\d+/, text => `https://tickets.example.com/${text}`)
    const wrapper = mountEditor('', {}, { default: () => h(RichTextEditorAutoLinkPlugin, { matchers: [...DEFAULT_LINK_MATCHERS, ticket] }) })
    await settle()
    await typeInto(wrapper, 'see T42 and https://example.com now')
    const hrefs = wrapper.findAll('[role="textbox"] a').map(anchor => anchor.attributes('href'))
    expect(hrefs).toEqual(['https://tickets.example.com/T42', 'https://example.com/'])
  })

  it('links a caller matcher only to a relative or http, https, mailto, tel target, and leaves other text as text', async () => {
    const otherScheme = createLinkMatcherWithRegExp(/\bnote-\d+\b/, note => `notes-app:${note}`)
    // 浏览器读网址时会丢掉协议里的制表符，这个仍然是 notes-app: 协议。
    const encodedScheme = createLinkMatcherWithRegExp(/\bblob-\d+\b/, blob => `notes\t-app:${blob}`)
    const script = createLinkMatcherWithRegExp(/\bjs-\d+\b/, () => 'javascript:alert(1)')
    const sms = createLinkMatcherWithRegExp(/\bsms-\d+\b/, text => `sms:${text}`)
    const relative = createLinkMatcherWithRegExp(/\bpage-\d+\b/, page => `/pages/${page}`)
    const ticket = createLinkMatcherWithRegExp(/T\d+/, text => `https://tickets.example.com/${text}`)
    const seen: Array<string | null> = []
    const wrapper = mountEditor('', {}, {
      default: () => h(RichTextEditorAutoLinkPlugin, {
        matchers: [otherScheme, encodedScheme, script, sms, relative, ticket],
        onChange: (url: string | null) => seen.push(url),
      }),
    })
    await settle()
    await typeInto(wrapper, 'see note-1, blob-2, js-3, sms-4, page-5 and T6 today')
    const hrefs = wrapper.findAll('[role="textbox"] a').map(anchor => anchor.attributes('href'))
    expect(hrefs).toEqual(['/pages/page-5', 'https://tickets.example.com/T6'])
    expect(seen).toEqual(['/pages/page-5', 'https://tickets.example.com/T6'])
    expect(wrapper.get('[role="textbox"]').text()).toContain('note-1, blob-2, js-3, sms-4')
  })

  it('reports a created link through the change event', async () => {
    const seen: Array<[string | null, string | null]> = []
    const wrapper = mountEditor('', {}, { default: () => h(RichTextEditorAutoLinkPlugin, { onChange: (url: string | null, prev: string | null) => seen.push([url, prev]) }) })
    await settle()
    await typeInto(wrapper, 'see https://example.com now')
    expect(seen.some(([url]) => url === 'https://example.com/')).toBe(true)
  })
})

describe('merged table cells', () => {
  it('keeps merged cells by default and splits them when hasCellMerge is false', async () => {
    const { RichTextEditorTablePlugin } = await import('./RichTextEditorTablePlugin.js')
    const { $createTableCellNode, $createTableNode, $createTableRowNode, TableCellHeaderStates } = await import('@lexical/table')
    const { $createParagraphNode, $createTextNode, $getRoot } = await import('lexical')

    const makeMergedDoc = () => {
      const w = mountEditor('')
      const ed = editorOf(w)
      ed.update(() => {
        const table = $createTableNode()
        const header = $createTableRowNode()
        const span = $createTableCellNode(TableCellHeaderStates.ROW, 2)
        span.append($createParagraphNode().append($createTextNode('Merged')))
        header.append(span)
        const body = $createTableRowNode()
        const a = $createTableCellNode(TableCellHeaderStates.NO_STATUS)
        a.append($createParagraphNode().append($createTextNode('A')))
        const b = $createTableCellNode(TableCellHeaderStates.NO_STATUS)
        b.append($createParagraphNode().append($createTextNode('B')))
        body.append(a, b)
        table.append(header, body)
        $getRoot().clear().append(table)
      }, { discrete: true })
      return w
    }

    const defaultWrapper = makeMergedDoc()
    await settle()
    expect(defaultWrapper.get('[role="textbox"] th').attributes('colspan')).toBe('2')

    const splitWrapper = mount(RichTextEditor, {
      props: {
        label: 'Notes',
        plugins: { table: h(RichTextEditorTablePlugin, { hasCellMerge: false }) },
      },
      attachTo: document.body,
    })
    mounted.push(splitWrapper)
    editorOf(splitWrapper).update(() => {
      const table = $createTableNode()
      const header = $createTableRowNode()
      const span = $createTableCellNode(TableCellHeaderStates.ROW, 2)
      span.append($createParagraphNode().append($createTextNode('Merged')))
      header.append(span)
      const body = $createTableRowNode()
      const a = $createTableCellNode(TableCellHeaderStates.NO_STATUS)
      a.append($createParagraphNode().append($createTextNode('A')))
      const b = $createTableCellNode(TableCellHeaderStates.NO_STATUS)
      b.append($createParagraphNode().append($createTextNode('B')))
      body.append(a, b)
      table.append(header, body)
      $getRoot().clear().append(table)
    }, { discrete: true })
    await settle()
    expect(splitWrapper.findAll('[role="textbox"] th')).toHaveLength(2)
  })

  it('appends subsequent pasted cells when multiple cells land on one merged cell', async () => {
    const { $createTableCellNode, $createTableNode, $createTableRowNode, TableCellHeaderStates } = await import('@lexical/table')
    const { $createParagraphNode, $createTextNode, $getRoot, $getSelection, SELECTION_INSERT_CLIPBOARD_NODES_COMMAND } = await import('lexical')

    const wrapper = mountEditor('')
    await settle()
    const editor = editorOf(wrapper)
    editor.update(() => {
      const table = $createTableNode()
      const row = $createTableRowNode()
      const merged = $createTableCellNode(TableCellHeaderStates.NO_STATUS, 2)
      merged.append($createParagraphNode().append($createTextNode('Old')))
      row.append(merged)
      const row2 = $createTableRowNode()
      const c1 = $createTableCellNode(TableCellHeaderStates.NO_STATUS)
      c1.append($createParagraphNode().append($createTextNode('1')))
      const c2 = $createTableCellNode(TableCellHeaderStates.NO_STATUS)
      c2.append($createParagraphNode().append($createTextNode('2')))
      row2.append(c1, c2)
      table.append(row, row2)
      $getRoot().clear().append(table)
      merged.selectStart()
    }, { discrete: true })

    editor.update(() => {
      const pasted = $createTableNode()
      const pRow = $createTableRowNode()
      const p1 = $createTableCellNode(TableCellHeaderStates.NO_STATUS)
      p1.append($createParagraphNode().append($createTextNode('First')))
      const p2 = $createTableCellNode(TableCellHeaderStates.NO_STATUS)
      p2.append($createParagraphNode().append($createTextNode('Second')))
      pRow.append(p1, p2)
      pasted.append(pRow)
      const selection = $getSelection()!
      editor.dispatchCommand(SELECTION_INSERT_CLIPBOARD_NODES_COMMAND, { nodes: [pasted], selection })
    }, { discrete: true })
    await settle()

    const mergedText = wrapper.findAll('[role="textbox"] td')[0]!.text()
    expect(mergedText).toContain('First')
    expect(mergedText).toContain('Second')
    expect(mergedText).not.toContain('Old')
  })
})
