import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import NumberInput from './NumberInput/NumberInput.vue'

// 字放大到一行加边框比尺寸高时，输入框跟着长高，不切掉字（happy-dom 不排版，只读样式源码）。

const stylesDir = resolve(__dirname, '../styles')
const read = (file: string): string => readFileSync(resolve(stylesDir, file), 'utf8')

function ruleBody(css: string, selector: string): string {
  const start = css.indexOf(`${selector} {`)
  expect(start, selector).toBeGreaterThanOrEqual(0)
  return css.slice(start, css.indexOf('}', start))
}

describe('fields grow with larger text', () => {
  it('number input: each size is a floor under one bordered text line and, with steppers, their column', () => {
    const css = read('number-input.css')
    expect(ruleBody(css, '  .astryx-number-input')).toContain('height: max(var(--astryx-input-height-md, 32px), var(--_number-input-line), var(--_number-input-steppers))')
    for (const size of ['sm', 'lg'])
      expect(ruleBody(css, `.astryx-number-input.size-${size}`)).toContain(`height: max(var(--astryx-input-height-${size}`)
    expect(ruleBody(css, '  .astryx-number-input[data-steppers=\'true\']')).toContain('calc(2 * 0.75rem + 3 * var(--astryx-border-width, 1px))')
    // Under a coarse pointer the steppers are hidden, so their column does not count.
    expect(css).toMatch(/@media \(pointer: coarse\) \{\s*\.astryx-number-input\[data-steppers='true'\] \{\s*--_number-input-steppers: 0px;/)
  })

  it('number input marks a field that shows steppers', () => {
    const plain = mount(NumberInput, { props: { 'label': 'Count', 'modelValue': 1, 'onUpdate:modelValue': () => {} } })
    expect(plain.get('.astryx-number-input').attributes('data-steppers')).toBeUndefined()
    const stepped = mount(NumberInput, { props: { 'label': 'Count', 'modelValue': 1, 'hasNumberSteppers': true, 'onUpdate:modelValue': () => {} } })
    expect(stepped.get('.astryx-number-input').attributes('data-steppers')).toBe('true')
  })

  it('input group: the row is the size or one bordered text line, whichever is taller', () => {
    const css = read('input-group.css')
    expect(ruleBody(css, '  .astryx-input-group')).toContain('height: max(var(--astryx-input-height-md, 32px), var(--_input-group-line))')
    expect(ruleBody(css, '.astryx-input-group.size-sm')).toContain('height: max(var(--astryx-input-height-sm, 28px), var(--_input-group-line))')
    expect(ruleBody(css, '.astryx-input-group.size-lg')).toContain('height: max(var(--astryx-input-height-lg, 36px), var(--_input-group-line))')
  })

  it('file input: the input-mode row grows from its size, and its prompt wraps inside the border', () => {
    const css = read('file-input.css')
    const row = ruleBody(css, '.astryx-file-input:not([data-mode=\'dropzone\'])')
    expect(row).toContain('height: auto')
    expect(row).toContain('min-height: var(--_file-input-row)')
    expect(row).toContain('padding-block: max(0px,')
    const prompt = ruleBody(css, '.astryx-file-input:not([data-mode=\'dropzone\']) .astryx-file-input-text[data-placeholder=\'true\']')
    expect(prompt).toContain('white-space: normal')
    expect(prompt).toContain('overflow-wrap: break-word')
  })
})
