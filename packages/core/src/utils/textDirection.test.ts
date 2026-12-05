import { describe, expect, it } from 'vitest'
import { createCommentVNode, createTextVNode, h } from 'vue'
import { cutTextDirection, isolateTextDirection, plainSlotText, textDirection } from './textDirection.js'

describe('textDirection', () => {
  it('lays out plain text with no right-to-left letter left to right', () => {
    for (const text of ['https://', '.com', '+3', '@alice', 'C++', '#design', 'Inbox', ''])
      expect(textDirection(text), text).toBe('ltr')
    expect(textDirection(42)).toBe('ltr')
  })

  it('leaves text with a right-to-left letter in the page direction', () => {
    for (const text of [
      'iPhone \u062C\u062F\u064A\u062F',
      'example.com \u0645\u0648\u0642\u0639',
      '\u05E9\u05DC\u05D5\u05DD',
      '\u0710\u0712',
      '\u0780\u0781',
      '\u07CA\u07CB',
      '\uFB50',
      '\u0800\u0801',
      '\u{1E900}\u{1E923}\u{1E924}!',
    ]) {
      expect(textDirection(text), text).toBeUndefined()
    }
  })

  it('reads an invisible leading character as no right-to-left letter', () => {
    expect(textDirection('\uFEFF+3')).toBe('ltr')
    expect(textDirection('\uFEFF\u05E9\u05DC\u05D5\u05DD')).toBeUndefined()
  })

  it('counts the right-to-left mark and the Arabic letter mark as right to left', () => {
    expect(textDirection('\u200F+3')).toBeUndefined()
    expect(textDirection('\u061C+3')).toBeUndefined()
  })

  it('leaves a rich node to its caller', () => {
    expect(textDirection(null)).toBeUndefined()
    expect(textDirection(undefined)).toBeUndefined()
    expect(textDirection(['a', 'b'])).toBeUndefined()
  })
})

describe('isolateTextDirection', () => {
  it('wraps text with no right-to-left letter in a left-to-right isolate', () => {
    expect(isolateTextDirection('https://example.com')).toBe('⁦https://example.com⁩')
    expect(isolateTextDirection('مرحبا')).toBe('مرحبا')
    expect(isolateTextDirection('')).toBe('')
  })
})

describe('cutTextDirection', () => {
  it('gives text in one script its own direction', () => {
    expect(cutTextDirection('Monthly report')).toBe('ltr')
    expect(cutTextDirection(42)).toBe('ltr')
    expect(cutTextDirection('\u05D3\u05D5\u05D7 \u05D7\u05D5\u05D3\u05E9\u05D9')).toBe('rtl')
    expect(cutTextDirection('\u05D3\u05D5\u05D7 2026')).toBe('rtl')
    expect(cutTextDirection('\u062A\u0642\u0631\u064A\u0631')).toBe('rtl')
  })

  it('leaves text that mixes both scripts, and a rich node, to the page', () => {
    expect(cutTextDirection('Invoice for \u05E9\u05D9\u05E8\u05D4')).toBeUndefined()
    expect(cutTextDirection('iPhone \u05E9\u05DC \u05D3\u05E0\u05D4')).toBeUndefined()
    expect(cutTextDirection(null)).toBeUndefined()
    expect(cutTextDirection(['a'])).toBeUndefined()
  })
})

describe('plainSlotText', () => {
  it('joins text nodes and skips comments, and gives up on an element', () => {
    expect(plainSlotText([createTextVNode('Save '), createCommentVNode('x'), createTextVNode('draft')])).toBe('Save draft')
    expect(plainSlotText([h('b', 'Save')])).toBeUndefined()
    expect(plainSlotText(undefined)).toBeUndefined()
  })
})
