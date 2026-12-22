import { readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { mount } from '@vue/test-utils'
import { describe, expect, it, vi } from 'vitest'
import { defineComponent, h, ref } from 'vue'
import { createCodeLanguage } from '../Code/grammar.js'
import { defineSyntaxTheme } from '../Code/syntaxTheme.js'
import { provideAstryxLocale } from '../locale/context.js'
import { CodeDiff, splitUnifiedDiff } from './index.js'

const cssPath = join(dirname(fileURLToPath(import.meta.url)), '../../styles/code-diff.css')
const cssText = readFileSync(cssPath, 'utf8')

const SAMPLE_BEFORE = [
  'export function add(a: number, b: number) {',
  '  return a + b',
  '}',
].join('\n')

const SAMPLE_AFTER = [
  'export function add(a: number, b: number): number {',
  '  return a + b + 0',
  '}',
].join('\n')

describe('codeDiff', () => {
  it('renders unified diff from { before, after } source with theme targets and stats', () => {
    const wrapper = mount(CodeDiff, {
      props: {
        source: { before: SAMPLE_BEFORE, after: SAMPLE_AFTER, path: 'src/math.ts' },
      },
    })

    const root = wrapper.find('.astryx-code-diff')
    expect(root.exists()).toBe(true)
    expect(root.attributes('data-view-mode')).toBe('unified')
    expect(wrapper.find('.astryx-code-diff-header').exists()).toBe(true)
    expect(wrapper.find('.astryx-code-diff-path').text()).toBe('src/math.ts')
    expect(wrapper.find('.astryx-code-diff__stat-added').text()).toBe('+2')
    expect(wrapper.find('.astryx-code-diff__stat-removed').text()).toBe('−2')
    expect(wrapper.findAll('[data-diff-change]').length).toBeGreaterThan(0)
    expect(wrapper.findAll('.astryx-token-keyword').length).toBeGreaterThan(0)
  })

  it('renders patch sources from splitUnifiedDiff and status tokens', () => {
    const patch = [
      'diff --git a/src/new.ts b/src/new.ts',
      'new file mode 100644',
      '--- /dev/null',
      '+++ b/src/new.ts',
      '@@ -0,0 +1 @@',
      '+export const created = 1',
      'diff --git a/src/gone.ts b/src/gone.ts',
      'deleted file mode 100644',
      '--- a/src/gone.ts',
      '+++ /dev/null',
      '@@ -1 +0,0 @@',
      '-export const removed = 1',
    ].join('\n')
    const [addedFile, deletedFile] = splitUnifiedDiff(patch)

    const added = mount(CodeDiff, { props: { source: addedFile } })
    expect(added.text()).toContain('Added')
    expect(added.find('.astryx-code-diff-path').text()).toBe('src/new.ts')

    const deleted = mount(CodeDiff, { props: { source: deletedFile } })
    expect(deleted.text()).toContain('Deleted')
    expect(deleted.find('.astryx-code-diff-path').text()).toBe('src/gone.ts')
  })

  it('warns once when a patch holds multiple files', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
    const patch = [
      'diff --git a/a.ts b/a.ts',
      '--- a/a.ts',
      '+++ b/a.ts',
      '@@ -1 +1 @@',
      '-a',
      '+b',
      'diff --git a/b.ts b/b.ts',
      '--- a/b.ts',
      '+++ b/b.ts',
      '@@ -1 +1 @@',
      '-c',
      '+d',
    ].join('\n')

    const wrapper = mount(CodeDiff, { props: { source: { patch } } })
    expect(wrapper.find('.astryx-code-diff-path').text()).toBe('a.ts')
    expect(warn).toHaveBeenCalled()
    warn.mockRestore()
  })

  it('supports split view with two panes, sizer row, and synced horizontal scroll', async () => {
    const wrapper = mount(CodeDiff, {
      props: {
        source: { before: SAMPLE_BEFORE, after: SAMPLE_AFTER, path: 'src/math.ts' },
        viewMode: 'split',
      },
    })

    expect(wrapper.find('.astryx-code-diff').attributes('data-view-mode')).toBe('split')
    const oldPane = wrapper.find('[data-pane="old"]')
    const newPane = wrapper.find('[data-pane="new"]')
    expect(oldPane.exists()).toBe(true)
    expect(newPane.exists()).toBe(true)
    expect(wrapper.findAll('.astryx-code-diff__sizer')).toHaveLength(2)

    Object.defineProperty(oldPane.element, 'scrollLeft', { value: 120, writable: true, configurable: true })
    Object.defineProperty(newPane.element, 'scrollLeft', { value: 0, writable: true, configurable: true })
    await oldPane.trigger('scroll')
    expect((newPane.element as HTMLDivElement).scrollLeft).toBe(120)
  })

  it('fires onLineNumberClick once with stable CodeDiffLineRef and keeps context anchored on new side', async () => {
    const onProp = vi.fn()
    const wrapper = mount(CodeDiff, {
      props: {
        source: { before: SAMPLE_BEFORE, after: SAMPLE_AFTER, path: 'src/math.ts' },
        onLineNumberClick: onProp,
      },
    })

    const buttons = wrapper.findAll('[data-diff-line-button]')
    // 2 removed (old), 2 added (new), 1 context (new only)
    expect(buttons).toHaveLength(5)
    await buttons[0].trigger('click')
    expect(onProp).toHaveBeenCalledTimes(1)
    expect(onProp.mock.calls[0][0]).toEqual({
      side: 'old',
      lineNumber: 1,
      kind: 'removed',
      text: 'export function add(a: number, b: number) {',
    })

    const last = buttons[buttons.length - 1]
    await last.trigger('click')
    expect(onProp).toHaveBeenCalledTimes(2)
    expect(onProp.mock.calls[1][0]).toEqual({
      side: 'new',
      lineNumber: 3,
      kind: 'context',
      text: '}',
    })
  })

  it('supports @line-number-click listener without double firing', async () => {
    const onEmit = vi.fn()
    const wrapper = mount(CodeDiff, {
      props: {
        source: { before: 'a\n', after: 'b\n', path: 'x.txt' },
      },
      attrs: {
        onLineNumberClick: onEmit,
      },
    })

    await wrapper.find('[data-diff-line-button]').trigger('click')
    expect(onEmit).toHaveBeenCalledTimes(1)
  })

  it('fires kebab-case :on-line-number-click prop bound in templates once', async () => {
    const onProp = vi.fn()
    const Host = defineComponent({
      components: { CodeDiff },
      setup() {
        return { source: { before: 'a\n', after: 'b\n', path: 'x.txt' }, onProp }
      },
      template: '<CodeDiff :source="source" :on-line-number-click="onProp" />',
    })
    const wrapper = mount(Host)
    await wrapper.find('[data-diff-line-button]').trigger('click')
    expect(onProp).toHaveBeenCalledTimes(1)
  })

  it('supports renderLineAnnotation via prop and scoped slot, hiding empty notes', () => {
    const viaProp = mount(CodeDiff, {
      props: {
        source: { before: SAMPLE_BEFORE, after: SAMPLE_AFTER, path: 'src/math.ts' },
        renderLineAnnotation: lineRef => (lineRef.side === 'new' && lineRef.lineNumber === 2 ? `Note: ${lineRef.text}` : null),
      },
    })
    expect(viaProp.findAll('.astryx-code-diff__annotation')).toHaveLength(1)
    expect(viaProp.find('.astryx-code-diff__annotation').text()).toContain('Note:   return a + b + 0')

    const viaSlot = mount(CodeDiff, {
      props: {
        source: { before: SAMPLE_BEFORE, after: SAMPLE_AFTER, path: 'src/math.ts' },
        viewMode: 'split',
      },
      slots: {
        renderLineAnnotation: (lineRef: { side: string, lineNumber: number }) =>
          lineRef.side === 'new' && lineRef.lineNumber === 3 ? h('span', 'Context note') : null,
      },
    })
    // Split view places context annotation only on the new side.
    const annotations = viaSlot.findAll('.astryx-code-diff__annotation-content')
    expect(annotations).toHaveLength(1)
    expect(annotations[0].text()).toBe('Context note')
  })

  it('preserves slot VNode annotation content when toggling between unified and split view', async () => {
    const wrapper = mount(CodeDiff, {
      props: {
        source: { before: SAMPLE_BEFORE, after: SAMPLE_AFTER, path: 'src/math.ts' },
        viewMode: 'unified',
      },
      slots: {
        renderLineAnnotation: (lineRef: { side: string, lineNumber: number }) =>
          lineRef.side === 'new' && lineRef.lineNumber === 2 ? h('span', 'Keep across toggle') : null,
      },
    })
    expect(wrapper.find('.astryx-code-diff__annotation-content').text()).toBe('Keep across toggle')
    await wrapper.setProps({ viewMode: 'split' })
    expect(wrapper.find('.astryx-code-diff__annotation-content').text()).toBe('Keep across toggle')
    await wrapper.setProps({ viewMode: 'unified' })
    expect(wrapper.find('.astryx-code-diff__annotation-content').text()).toBe('Keep across toggle')
  })

  it('supports endContent via prop and slot and collapsible modes', async () => {
    const wrapper = mount(CodeDiff, {
      props: {
        source: { before: 'a\n', after: 'b\n', path: 'a.txt' },
        endContent: 'prop-end',
        collapsible: { defaultIsOpen: false },
      },
    })

    expect(wrapper.find('.astryx-code-diff__end-content').text()).toBe('prop-end')
    const toggle = wrapper.find('.astryx-code-diff__toggle')
    expect(toggle.attributes('aria-expanded')).toBe('false')
    await toggle.trigger('click')
    expect(toggle.attributes('aria-expanded')).toBe('true')

    const fixed = mount(CodeDiff, {
      props: {
        source: { before: 'a\n', after: 'b\n', path: 'a.txt' },
        collapsible: false,
      },
      slots: {
        endContent: () => h('span', 'slot-end'),
      },
    })
    expect(fixed.find('.astryx-code-diff__toggle').exists()).toBe(false)
    expect(fixed.find('.astryx-code-diff__end-content').text()).toBe('slot-end')
  })

  it('renders forced-colors bars for bars and none indicators and keeps SR labels', () => {
    const bars = mount(CodeDiff, {
      props: {
        source: { before: 'a\n', after: 'b\n', path: 'a.txt' },
        changeIndicator: 'bars',
        hasChangeBackground: false,
        hasLineNumbers: false,
      },
    })
    expect(bars.findAll('.astryx-code-diff__bar--added')).toHaveLength(1)
    expect(bars.findAll('.astryx-code-diff__bar--removed')).toHaveLength(1)
    expect(bars.find('table').attributes('data-change-background')).toBe('false')
    expect(bars.findAll('.astryx-code-diff__gutter')).toHaveLength(0)

    const none = mount(CodeDiff, {
      props: {
        source: { before: 'a\n', after: 'b\n', path: 'a.txt' },
        changeIndicator: 'none',
      },
    })
    expect(none.findAll('.astryx-code-diff__bar--forced')).toHaveLength(2)
    expect(none.text()).toContain('Added')
    expect(none.text()).toContain('Removed')
  })

  it('infers custom languages from codeLanguages and respects language prop', () => {
    const customLang = createCodeLanguage({
      name: 'demo',
      identifiers: ['demo'],
      fileExtensions: ['demo'],
      tokenize: code => [{ type: 'keyword', start: 0, end: code.length }],
    })
    const wrapper = mount(CodeDiff, {
      props: {
        source: { before: 'old', after: 'new', path: 'file.demo' },
        codeLanguages: [customLang],
      },
    })
    expect(wrapper.findAll('.astryx-token-keyword').length).toBeGreaterThan(0)
  })

  it('applies syntaxTheme and remounts only when toggled on/off', async () => {
    const themeA = defineSyntaxTheme({
      name: 'theme-a',
      tokens: {
        keyword: '#f00',
        string: '#0f0',
        comment: '#888',
        number: '#00f',
        function: '#0ff',
        type: '#f0f',
        variable: '#111',
        operator: '#222',
        constant: '#333',
        tag: '#444',
        attribute: '#555',
        property: '#666',
        punctuation: '#777',
        background: '#fff',
      },
    })
    const themeB = defineSyntaxTheme({ ...themeA, name: 'theme-b' })
    const wrapper = mount(CodeDiff, {
      props: {
        source: { before: 'a', after: 'b', path: 'x.ts' },
        syntaxTheme: themeA,
      },
    })
    const firstRoot = wrapper.find('.astryx-code-diff').element
    expect(wrapper.find('.astryx-syntax-theme').attributes('data-astryx-syntax-theme')).toBe('theme-a')

    await wrapper.setProps({ syntaxTheme: themeB })
    expect(wrapper.find('.astryx-syntax-theme').attributes('data-astryx-syntax-theme')).toBe('theme-b')
    expect(wrapper.find('.astryx-code-diff').element).toBe(firstRoot)

    await wrapper.setProps({ syntaxTheme: undefined })
    expect(wrapper.find('.astryx-syntax-theme').exists()).toBe(false)
    expect(wrapper.find('.astryx-code-diff').element).not.toBe(firstRoot)
  })

  it('folds large files (> 2000 changed lines) and auto-expands when annotated', async () => {
    const lines = Array.from({ length: 2005 }, (_, i) => `+line ${i}`).join('\n')
    const patch = `diff --git a/big.txt b/big.txt\n--- a/big.txt\n+++ b/big.txt\n@@ -0,0 +1,2005 @@\n${lines}`

    const folded = mount(CodeDiff, { props: { source: { patch } } })
    expect(folded.find('[data-diff-fold]').exists()).toBe(true)
    expect(folded.find('table').exists()).toBe(false)
    expect(folded.text()).toContain('Large change: 2,005 lines')

    const annotated = mount(CodeDiff, {
      props: {
        source: { patch },
        renderLineAnnotation: lineRef => (lineRef.lineNumber === 10 ? 'Keep open' : null),
      },
    })
    expect(annotated.find('table').exists()).toBe(true)
    expect(annotated.text()).toContain('Keep open')
  })

  it('renders localized zh-CN labels via provideAstryxLocale', () => {
    const Host = defineComponent({
      setup() {
        const locale = ref('zh-CN')
        provideAstryxLocale(locale)
        return () => h(CodeDiff, {
          source: { before: null, after: 'export const x = 1\n', path: 'a.ts' },
          onLineNumberClick: () => {},
        })
      },
    })
    const wrapper = mount(Host)
    expect(wrapper.text()).toContain('已添加')
    expect(wrapper.find('[data-diff-line-button]').attributes('aria-label')).toBe('更改后第 1 行')
  })

  it('gates line-number hover underline behind @media (hover: hover) and keeps forced-colors bars', () => {
    expect(cssText).toMatch(/@media\s*\(hover:\s*hover\)\s*\{[\s\S]*\.astryx-code-diff__gutter-button:hover[\s\S]*text-decoration-line:\s*underline/)
    expect(cssText).toMatch(/@media\s*\(forced-colors:\s*active\)\s*\{[\s\S]*\.astryx-code-diff__bar--forced[\s\S]*display:\s*block/)
    expect(cssText).not.toContain('!important')
  })
})
