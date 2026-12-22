import { readFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { describe, expect, it } from 'vitest'

const css = readFileSync(resolve(dirname(fileURLToPath(import.meta.url)), '../../styles/chat.css'), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '')

/** 选择器恰好是 `selector` 的所有规则，声明块拼在一起（同一个选择器可能分几处写）。 */
function rule(selector: string): string {
  const escaped = selector.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
  const matches = [...css.matchAll(new RegExp(`(?:^|\\})\\s*${escaped}\\s*\\{([^}]*)\\}`, 'gm'))]
  if (matches.length === 0)
    throw new Error(`rule not found: ${selector}`)
  return matches.map(match => match[1]).join('\n')
}

describe('chat.css 头像偏移', () => {
  it('不用「兄弟相对」的 :has(~ …)，也不让外层消息的名字影响嵌套消息', () => {
    expect(css).not.toMatch(/:has\(\s*~/)
    expect(rule('.astryx-chat-message')).toContain('--_chat-avatar-offset: 0px')
    expect(rule('.astryx-chat-message:has([data-chat-name])')).toContain('--_chat-avatar-offset: var(--astryx-spacing-5')
    expect(rule('.astryx-chat-message__avatar')).toContain('margin-block-start: var(--_chat-avatar-offset)')
    expect(css).not.toContain('.astryx-chat-message:has([data-chat-name]) .astryx-chat-message__avatar')
  })
})

describe('chat.css 输入区', () => {
  it('页脚里调用方的操作换行，发送操作不让出宽度', () => {
    const start = rule('.astryx-chat-composer__footer-start')
    expect(start).toContain('flex-wrap: wrap')
    expect(start).toContain('min-width: 0')
    expect(rule('.astryx-chat-composer__footer-end')).toContain('flex-shrink: 0')
  })

  it('粗指针下输入区的聚焦外观立刻显示，不淡入', () => {
    const coarse = /@media \(pointer: coarse\) \{\s*\.astryx-chat-composer__body \{([^}]*)\}/.exec(css)
    expect(coarse?.[1]).toContain('transition-duration: 0s')
  })

  it('编辑区自己有一行的下限', () => {
    expect(rule('.astryx-chat-composer-input__editable')).toContain('min-height: 22px')
  })

  it('抽屉的圆角和塞入量跟着输入区自己的圆角，单独使用时取聊天圆角', () => {
    const drawer = rule('.astryx-chat-drawer')
    expect(drawer).toContain('border-start-start-radius: var(--_chat-composer-radius, var(--astryx-radius-chat, var(--astryx-radius-container, 0.75rem)))')
    expect(drawer).toContain('margin-block-end: calc(-1 * var(--_chat-composer-radius, var(--astryx-radius-chat, var(--astryx-radius-container, 0.75rem))))')
  })

  it('发送键自己声明按钮圆角，在输入区里保持圆形', () => {
    expect(rule('.astryx-chat-send')).toContain('--astryx-button-radius: var(--astryx-radius-full, 9999px)')
  })
})

describe('chat.css 系统消息', () => {
  it('默认系统消息的行高读主题的辅助文字行高', () => {
    expect(rule('.astryx-chat-system-message[data-variant=\'default\']')).toContain('line-height: var(--astryx-text-supporting-leading, 1.6667)')
  })
})

describe('chat.css 消息列表', () => {
  it('键盘焦点环画在列表自己的盒子里面，用共享的焦点环令牌', () => {
    const ring = rule('.astryx-chat-message-list:focus-visible')
    expect(ring).toContain('var(--astryx-focus-outline-width, 2px)')
    expect(ring).toContain('outline-offset: calc(-1 * var(--astryx-focus-outline-width, 2px))')
  })

  it('跟随滚动不再靠隐藏滚动条的属性选择器', () => {
    expect(css).not.toContain('data-astryx-scrolling')
  })
})

describe('chat.css 听写与减少动效', () => {
  it('还没确认的听写文字用次要文字色、不减透明度', () => {
    const interim = rule('.astryx-chat-composer-input__interim')
    expect(interim).toContain('color: var(--astryx-color-text-secondary)')
    expect(interim).toContain('font-style: italic')
    expect(interim).not.toContain('opacity')
  })

  it('主题减少动效标记下，滚动按钮、工具调用箭头和听写音量条直接落位', () => {
    const marked = /((?::where\(\[data-astryx-reduced-motion\]\) [^{,]+(?:,\s*)?)+)\{([^}]*)\}/g
    const covered = new Set<string>()
    for (const match of css.matchAll(marked)) {
      if (!/transition: none/.test(match[2]))
        continue
      for (const selector of match[1].split(','))
        covered.add(selector.replace(':where([data-astryx-reduced-motion])', '').trim())
    }
    for (const part of ['.astryx-chat-scroll-button__pill', '.astryx-chat-tool-calls__chevron', '.astryx-chat-dictation__bar'])
      expect(covered).toContain(part)
  })
})

describe('chat.css 无阴影输入区的边框', () => {
  it('静止和悬停读 3:1 的控件边框角色，和文字输入框一致', () => {
    expect(rule('.astryx-chat-composer__body[data-elevation=\'none\']')).toContain('border-color: var(--astryx-color-border-control, light-dark(#848484, #777777))')
    expect(rule('.astryx-chat-composer__body[data-elevation=\'none\']:hover:not(:focus-within)')).toContain('color-mix(in srgb, var(--astryx-color-border-control, light-dark(#848484, #777777)) 30%, transparent)')
  })

  it('无阴影输入区只在非键盘聚焦编辑器且无其他控件 :focus-visible 时画内圈阴影', () => {
    const borderRule = rule('.astryx-chat-composer__body[data-elevation=\'none\']:focus-within')
    expect(borderRule).toContain('border-color: var(--astryx-color-accent)')
    expect(borderRule).not.toContain('box-shadow')

    const insetSelector = '.astryx-chat-composer__body[data-elevation=\'none\']:focus-within:not([data-keyboard-focus]):not(:has(:focus-visible:not(textarea, [contenteditable="true"], [role="textbox"], [role="combobox"][contenteditable], input:not([type]), input[type="text"], input[type="search"], input[type="email"], input[type="url"], input[type="tel"], input[type="password"], [contenteditable]:not([contenteditable="false"]))))'
    expect(rule(insetSelector)).toContain('box-shadow: inset 0 0 0 2px var(--astryx-color-accent-muted)')
  })
})
