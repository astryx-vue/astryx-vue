import type { ComponentInternalInstance, MaybeRefOrGetter } from 'vue'
import { getCurrentInstance, onMounted, onScopeDispose, toValue } from 'vue'
import { isModalDialog, topModalLayerContainer } from '../layer/dismissStack.js'
import { isImeKeyEvent } from '../utils/ime.js'
import { isApplePlatform } from './internal/platform.js'

/**
 * 一条全局快捷键。
 *
 * `keys` 用 `+` 串起来，例如 `mod+k`、`?`、`escape`。
 * 会被 shift 改变的标点按它敲出来的字符注册：写 `?`，不要写 `shift+/`，因为最后一个键是和 `event.key` 比的。
 * Apple 平台（macOS，以及接了硬件键盘的 iPadOS、iOS）上 Option 会改掉敲出来的字符（Option+A 敲出 `å`）。
 * 这时带 `alt` 的组合如果最后一个键是字母、数字、标点或空格，而 Option 敲出的是死键或非 ASCII 字符，
 * 就改按这个键在美式布局上的位置（`event.code`）匹配，不管实际是什么布局。
 * Option 敲出普通 ASCII 字符时仍按字符匹配：德语 Mac 的 Option+L 敲出 `@`，命中的是 `alt+@` 而不是 `alt+l`。
 * Apple 平台上被 shift 改变的标点要连 shift 一起写：`alt+shift+/`，不要写 `alt+?`。
 * `mod` 在 Apple 平台是 ⌘，其他平台是 Ctrl，和 Kbd 用同一套平台判断。
 * 没有写 `shift` 时，忽略 shift 状态，所以单个字母不区分大小写。
 * 字面量 `+` 写成 `plus`。
 */
export interface Hotkey {
  keys: string
  /** 命中后调用。事件会被 preventDefault。 */
  onPress: (event: KeyboardEvent) => void
  /**
   * 焦点在输入框、文本域、下拉框或可编辑区域时也触发。
   * @default false
   */
  allowInInputs?: boolean
  /** 暂时停用，不必卸掉监听。 */
  isDisabled?: boolean
}

const KEY_ALIASES: Record<string, string> = {
  esc: 'escape',
  space: ' ',
  up: 'arrowup',
  down: 'arrowdown',
  left: 'arrowleft',
  right: 'arrowright',
  return: 'enter',
  plus: '+',
}

/** 标点键不按 shift 时敲出的字符对应的 `event.code`。 */
const PUNCTUATION_CODES: Record<string, string> = {
  ',': 'Comma',
  '.': 'Period',
  '/': 'Slash',
  ';': 'Semicolon',
  '\'': 'Quote',
  '[': 'BracketLeft',
  ']': 'BracketRight',
  '\\': 'Backslash',
  '-': 'Minus',
  '=': 'Equal',
  '`': 'Backquote',
}

/** 美式布局上敲出 `key` 的物理键（`event.code`）；字母、数字、标点、空格之外的键返回 null。 */
function physicalKeyCode(key: string): string | null {
  if (key === ' ')
    return 'Space'
  if (/^[a-z]$/.test(key))
    return `Key${key.toUpperCase()}`
  if (/^\d$/.test(key))
    return `Digit${key}`
  return PUNCTUATION_CODES[key] ?? null
}

/**
 * Option 死键（macOS 上的 Option+E）。有的浏览器会给它报输入法的 keyCode 229，
 * 但它在这里并没有开始拼字，带 alt 的组合仍然可以命中它。正在输入框里拼字的死键不算。
 */
function isOptionDeadKey(event: KeyboardEvent): boolean {
  return event.key === 'Dead' && event.altKey && event.isComposing !== true
}

function isTypingTarget(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement))
    return false
  if (target.isContentEditable)
    return true
  const tag = target.tagName
  return tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT'
}

function matchesCombo(keys: string, event: KeyboardEvent, isApple: boolean): boolean {
  const parts = keys
    .toLowerCase()
    .split('+')
    .map(part => part.trim())
    .filter(Boolean)
  if (parts.length === 0)
    return false

  const key = parts[parts.length - 1] ?? ''
  const mods = new Set(parts.slice(0, -1))
  const wantsMod = mods.has('mod')
  const wantsCtrl = mods.has('ctrl') || (wantsMod && !isApple)
  const wantsMeta = mods.has('meta') || (wantsMod && isApple)
  const wantsAlt = mods.has('alt')
  const wantsShift = mods.has('shift')

  if (event.ctrlKey !== wantsCtrl)
    return false
  if (event.metaKey !== wantsMeta)
    return false
  if (event.altKey !== wantsAlt)
    return false
  if (wantsShift && !event.shiftKey)
    return false

  const expected = KEY_ALIASES[key] ?? key
  if (event.key.toLowerCase() === expected)
    return true
  // Apple 平台上 Option 会改掉键敲出的字符：Option+A 是 å，Option+1 是 ¡，有的键是死键。
  // 别的平台 Alt 不改字符，而 AltGr（报成 Ctrl+Alt）敲出的字母不能触发快捷键，所以只在 Apple 上按位置匹配。
  const isRewrittenByOption = event.key === 'Dead'
    || (event.key.length === 1 && event.key.charCodeAt(0) > 0x7E)
  return isApple
    && wantsAlt
    && isRewrittenByOption
    && event.code !== ''
    && event.code === physicalKeyCode(expected)
}

function elementOf(instance: ComponentInternalInstance): Element | null {
  const proxyEl = (instance.proxy as { $el?: unknown } | null)?.$el
  if (proxyEl instanceof Element)
    return proxyEl
  if (proxyEl instanceof Node && proxyEl.parentElement != null)
    return proxyEl.parentElement
  const vnodeEl = instance.vnode.el
  if (vnodeEl instanceof Element)
    return vnodeEl
  if (vnodeEl instanceof Node && vnodeEl.parentElement != null)
    return vnodeEl.parentElement
  return null
}

/**
 * 调用方组件是否位于当前最顶层模态对话框 `modal` 内部。
 * 若组件位于某个已打开的非模态对话框（如无遮罩 Drawer/BottomSheet）内，则沿组件树继续向上找。
 */
function isInstanceInsideModal(instance: ComponentInternalInstance | null, modal: Element): boolean {
  if (instance == null)
    return false
  const el = elementOf(instance)
  if (el != null && modal.contains(el))
    return true
  if (el != null) {
    const enclosingDialog = el.closest('dialog')
    if (enclosingDialog != null && enclosingDialog !== modal && enclosingDialog.open && !isModalDialog(enclosingDialog))
      return isInstanceInsideModal(instance.parent, modal)
  }
  return false
}

/**
 * 对应原版 Astryx 的 `hooks/useHotkeys`。
 *
 * 一个实例只在 window 上挂一个 keydown。快捷键列表放在调用方，
 * 重新渲染不会反复订阅。已经 preventDefault 的事件、输入法组合中的事件会跳过。
 * 焦点在输入控件里时默认不触发，除非那一条写了 `allowInInputs`。
 * 模态层（原生 `showModal()` 打开的 Dialog、带遮罩的 Drawer/BottomSheet、Lightbox、
 * MobileNav、底部弹层形式的菜单或 Popover）打开时，只触发登记在最顶层模态层内部的快捷键；
 * 锚定的非模态浮层不拦截页面级快捷键。
 *
 * 单个没有修饰键的字符（例如 `c`、`/`）很容易被语音输入误触。
 * 如果注册这种快捷键，调用方需要提供关闭、改键，或只在组件有焦点时生效。
 */
export function useHotkeys(hotkeys: MaybeRefOrGetter<readonly Hotkey[]>): void {
  const callerInstance = getCurrentInstance()
  let stop: (() => void) | null = null

  function start(): void {
    if (typeof window === 'undefined' || stop != null)
      return
    const isApple = isApplePlatform()

    function handleKeyDown(event: KeyboardEvent): void {
      if (event.defaultPrevented || (isImeKeyEvent(event) && !isOptionDeadKey(event)))
        return
      const target = event.target as Node | null
      const modal = topModalLayerContainer(target?.ownerDocument ?? document)
      if (modal != null && !isInstanceInsideModal(callerInstance, modal))
        return
      const isTyping = isTypingTarget(event.target)
      for (const hotkey of toValue(hotkeys)) {
        if (hotkey.isDisabled)
          continue
        if (isTyping && hotkey.allowInInputs !== true)
          continue
        if (matchesCombo(hotkey.keys, event, isApple)) {
          event.preventDefault()
          hotkey.onPress(event)
          return
        }
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    stop = () => {
      window.removeEventListener('keydown', handleKeyDown)
      stop = null
    }
  }

  onMounted(start)
  onScopeDispose(() => {
    stop?.()
  })
}
