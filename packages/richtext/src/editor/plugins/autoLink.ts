import type { AutoLinkConfig, LinkMatcher } from '@lexical/link'
import type { LexicalEditor } from 'lexical'
import { $isCodeNode } from '@lexical/code'
import { createLinkMatcherWithRegExp, registerAutoLink } from '@lexical/link'
import { EMAIL_MATCHER, isAllowedLinkTarget, sanitizeUrl, URL_MATCHER } from '../../linkUtils.js'
import { coreRefusesUrl } from '../../markdownCharacterReferences.js'

/**
 * 自动生成的链接都带这两个属性，在新标签页打开。只要有 `target="_blank"`，
 * 就必须同时有 `rel="noopener noreferrer"`，否则被打开的页面能通过 `window.opener` 反过来操控原页面。
 */
export const NEW_TAB_LINK_ATTRIBUTES = {
  target: '_blank',
  rel: 'noopener noreferrer',
} as const

/**
 * 默认的两个匹配器：网址（没写协议就补 `https://`）和邮箱（写成 `mailto:` 链接）。
 * 网址都过一遍 `sanitizeUrl`，所以写进去的只可能是 http、https、mailto、tel。
 */
export const DEFAULT_LINK_MATCHERS: LinkMatcher[] = [
  (text) => {
    const match = createLinkMatcherWithRegExp(URL_MATCHER, url => sanitizeUrl(url))(text)
    return match ? { ...match, attributes: NEW_TAB_LINK_ATTRIBUTES } : null
  },
  (text) => {
    const match = createLinkMatcherWithRegExp(EMAIL_MATCHER, email => `mailto:${email}`)(text)
    return match ? { ...match, attributes: NEW_TAB_LINK_ATTRIBUTES } : null
  },
]

/** 只有相对地址、或协议是手动输入链接也允许的那几种（http、https、mailto、tel）且不被 Markdown 拒绝，才变成链接；别的匹配结果保持为文本。 */
function keepAllowedTarget(matcher: LinkMatcher): LinkMatcher {
  return (text) => {
    const match = matcher(text)
    return match != null && isAllowedLinkTarget(match.url) && !coreRefusesUrl(match.url) ? match : null
  }
}

export interface AutoLinkOptions {
  /**
   * 要识别哪些写法。不传就用 `DEFAULT_LINK_MATCHERS`（网址和邮箱）。传入的数组替换默认值，
   * 要保留网址和邮箱链接就把 `DEFAULT_LINK_MATCHERS` 展开进去。
   * 匹配器给出的网址必须是相对地址，或用 http、https、mailto、tel 协议，否则那段文字保持为文本。
   */
  matchers?: LinkMatcher[]
  /** 自动加、改、去掉链接时调用：新网址（去掉时是 `null`）和原来的网址。 */
  onChange?: (url: string | null, prevUrl: string | null) => void
}

/**
 * 把输入或粘贴的网址、邮箱自动变成链接。返回取消注册的函数。
 * 需要 `AutoLinkNode`，默认节点里已经有了。
 */
export function registerRichTextAutoLink(editor: LexicalEditor, options: AutoLinkOptions = {}): () => void {
  const config: Partial<AutoLinkConfig> & Omit<AutoLinkConfig, 'separatorRegex'> = {
    matchers: (options.matchers ?? DEFAULT_LINK_MATCHERS).map(keepAllowedTarget),
    changeHandlers: options.onChange ? [options.onChange] : [],
    // 代码块里只放代码：输入、粘贴或导入的网址都不自动变成链接。
    excludeParents: [$isCodeNode],
  }
  return registerAutoLink(editor, config)
}
