import type { SerializedLinkNode } from '@lexical/link'
import { LinkNode } from '@lexical/link'
import { mount } from '@vue/test-utils'
import { afterEach, describe, expect, it } from 'vitest'
import { nextTick } from 'vue'
import RichTextEditor from './RichTextEditor.vue'
import RichTextView from './RichTextView.vue'

class CustomLinkNode extends LinkNode {
  static override getType(): string {
    return 'custom-link'
  }

  static override clone(node: CustomLinkNode): CustomLinkNode {
    return new CustomLinkNode(node.__url, { rel: node.__rel, target: node.__target, title: node.__title }, node.__key)
  }

  static override importJSON(serializedNode: SerializedLinkNode): CustomLinkNode {
    return new CustomLinkNode(serializedNode.url, {
      rel: serializedNode.rel,
      target: serializedNode.target,
      title: serializedNode.title,
    })
  }

  override exportJSON(): SerializedLinkNode {
    return { ...super.exportJSON(), type: 'custom-link', version: 1 }
  }
}

const mounted: Array<{ unmount: () => void }> = []
afterEach(() => {
  for (const wrapper of mounted.splice(0))
    wrapper.unmount()
  document.body.innerHTML = ''
})

function stateWithLink(type: 'link' | 'autolink' | 'custom-link', url: string, text: string): string {
  return JSON.stringify({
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
        children: [{
          type,
          version: 1,
          url,
          rel: null,
          target: null,
          title: null,
          direction: null,
          format: '',
          indent: 0,
          children: [{
            type: 'text',
            version: 1,
            text,
            detail: 0,
            format: 0,
            mode: 'normal',
            style: '',
          }],
        }],
      }],
    },
  })
}

describe('refused links render as plain text', () => {
  it('unwraps refused LinkNode and custom LinkNode subclasses in RichTextEditor and RichTextView', async () => {
    const editorWrapper = mount(RichTextEditor, {
      props: {
        label: 'Notes',
        nodes: [CustomLinkNode],
        defaultValue: stateWithLink('custom-link', 'javascript:alert(1)', 'Click me'),
      },
      attachTo: document.body,
    })
    mounted.push(editorWrapper)
    await nextTick()
    expect(editorWrapper.find('a').exists()).toBe(false)
    expect(editorWrapper.get('[role="textbox"]').text()).toBe('Click me')

    const viewWrapper = mount(RichTextView, {
      props: {
        value: stateWithLink('link', 'javascript:alert(1)', 'Bad link'),
      },
      attachTo: document.body,
    })
    mounted.push(viewWrapper)
    await nextTick()
    expect(viewWrapper.find('a').exists()).toBe(false)
    expect(viewWrapper.text()).toBe('Bad link')
  })

  it('keeps a refused AutoLinkNode unlinked with its URL cleared', async () => {
    const viewWrapper = mount(RichTextView, {
      props: {
        value: stateWithLink('autolink', 'javascript:alert(1)', 'bad.example'),
      },
      attachTo: document.body,
    })
    mounted.push(viewWrapper)
    await nextTick()
    expect(viewWrapper.find('a').exists()).toBe(false)
    expect(viewWrapper.text()).toBe('bad.example')
  })
})
