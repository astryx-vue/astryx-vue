import { mount } from '@vue/test-utils'
import { afterEach, describe, expect, it } from 'vitest'
import { h } from 'vue'
import ChatToolCalls from './Chat/ChatToolCalls.vue'
import ChatTriggerMenu from './Chat/ChatTriggerMenu.vue'
import Outline from './Outline/Outline.vue'
import SegmentedControl from './SegmentedControl/SegmentedControl.vue'
import SegmentedControlItem from './SegmentedControl/SegmentedControlItem.vue'
import { CUT_TEXT_PAGE_ALIGN_CLASS } from './utils/textDirection.js'

/**
 * 自己用省略号截短的标签按文字自己的方向截：只有一种文字的标签取那种文字的方向，
 * 右到左页面上的拉丁标签、左到右页面上的希伯来文标签都保留开头；两种文字混排的沿用页面方向。
 * 带 `dir` 的元素同时带页面对齐类。
 */

const LATIN = 'Monthly revenue report'
const HEBREW = 'דוח הכנסות חודשי'
const MIXED = 'דוח API'

function expectCut(element: Element | null, dir: 'ltr' | 'rtl' | null): void {
  expect(element).not.toBeNull()
  expect(element!.getAttribute('dir')).toBe(dir)
  expect(element!.classList.contains(CUT_TEXT_PAGE_ALIGN_CLASS)).toBe(dir != null)
}

afterEach(() => {
  document.body.innerHTML = ''
})

describe('cut labels take their own direction', () => {
  it('labels of SegmentedControl items', () => {
    const wrapper = mount(SegmentedControl, {
      props: { label: 'View', modelValue: 'a' },
      slots: {
        default: () => [
          h(SegmentedControlItem, { value: 'a', label: LATIN }),
          h(SegmentedControlItem, { value: 'b', label: HEBREW }),
          h(SegmentedControlItem, { value: 'c', label: MIXED }),
        ],
      },
    })
    const labels = wrapper.findAll('.astryx-segmented-control-item__label').map(label => label.element)
    expectCut(labels[0]!, 'ltr')
    expectCut(labels[1]!, 'rtl')
    expectCut(labels[2]!, null)
  })

  it('labels of Outline items', () => {
    const wrapper = mount(Outline, {
      props: {
        items: [
          { id: 'a', label: LATIN, level: 2 },
          { id: 'b', label: HEBREW, level: 2 },
          { id: 'c', label: MIXED, level: 2 },
        ],
      },
    })
    const labels = wrapper.findAll('.astryx-outline__label').map(label => label.element)
    expectCut(labels[0]!, 'ltr')
    expectCut(labels[1]!, 'rtl')
    expectCut(labels[2]!, null)
  })

  it('names and targets of ChatToolCalls, in a row and in the collapsed header', () => {
    const wrapper = mount(ChatToolCalls, {
      props: {
        calls: [
          { name: 'search_docs', target: HEBREW, status: 'complete' },
          { name: 'read_file', target: 'src/index.ts', status: 'running' },
        ],
      },
    })
    const names = wrapper.findAll('.astryx-chat-tool-calls__name').map(name => name.element)
    const targets = wrapper.findAll('.astryx-chat-tool-calls__target').map(target => target.element)
    expect(names.length).toBeGreaterThan(0)
    names.forEach(name => expectCut(name, 'ltr'))
    expect(targets.map(target => target.getAttribute('dir'))).toContain('ltr')
    targets.forEach(target => expectCut(target, target.textContent === HEBREW ? 'rtl' : 'ltr'))
  })

  it('the Chat trigger menu\'s default item labels', () => {
    mount(ChatTriggerMenu, {
      attachTo: document.body,
      props: {
        open: true,
        anchor: document.body,
        listboxId: 'mentions',
        label: 'Mentions',
        items: [
          { id: 'a', label: LATIN },
          { id: 'b', label: HEBREW },
          { id: 'c', label: MIXED },
        ],
        highlightedIndex: 0,
        loading: false,
        loadingText: 'Loading',
        empty: null,
        keyboardMove: false,
      },
    })
    const labels = Array.from(document.querySelectorAll('.astryx-chat-trigger__label'))
    expect(labels).toHaveLength(3)
    expectCut(labels[0]!, 'ltr')
    expectCut(labels[1]!, 'rtl')
    expectCut(labels[2]!, null)
  })
})
