import type { LinkNode } from '@lexical/link'
import type { LexicalEditor, LexicalNode, NodeKey } from 'lexical'
import { $isAutoLinkNode, $isLinkNode } from '@lexical/link'
import { $findMatchingParent } from '@lexical/utils'
import {
  $addUpdateTag,
  $getNodeByKey,
  $getSelection,
  $isRangeSelection,
  HISTORY_PUSH_TAG,
} from 'lexical'
import { isOpenableUrl, sanitizeUrl } from '../linkUtils.js'

/** 节点所在的有效链接；已取消链接的 AutoLinkNode 视为纯文本。 */
export function $linkOf(node: LexicalNode | null): LinkNode | null {
  const link = node == null ? null : $findMatchingParent(node, $isLinkNode)
  return $isLinkNode(link) && !($isAutoLinkNode(link) && link.getIsUnlinked())
    ? link
    : null
}

/** 折叠选区（光标）所在的有效链接，没有则返回 null。 */
export function $caretLink(): LinkNode | null {
  const selection = $getSelection()
  return $isRangeSelection(selection) && selection.isCollapsed()
    ? $linkOf(selection.anchor.getNode())
    : null
}

/** 输入的网址按链接规则（`sanitizeUrl`）变成的地址；规则不接受时返回 null。 */
export function toLinkHref(entered: string): string | null {
  const href = sanitizeUrl(entered.trim())
  return href === 'about:blank' ? null : href
}

/**
 * 移除指定键的链接并保留文字（一步撤销）。
 * AutoLinkNode 改为标记 unlinked，避免自动链接插件再次把它变回链接。
 */
export function removeLinkAt(editor: LexicalEditor, key: NodeKey): void {
  editor.update(
    () => {
      const node = $getNodeByKey(key)
      if (!$isLinkNode(node))
        return
      $addUpdateTag(HISTORY_PUSH_TAG)
      if ($isAutoLinkNode(node)) {
        node.setIsUnlinked(true)
        return
      }
      for (const child of node.getChildren())
        node.insertBefore(child)
      node.remove()
    },
    { discrete: true },
  )
}

/**
 * 设置指定键的链接地址（一步撤销），按 `hasNewTabLinks` 写入或清除 target/rel。
 * 输入为空则移除链接并保留文字；规则拒绝时返回 false 且不做修改。
 */
export function setLinkUrlAt(
  editor: LexicalEditor,
  key: NodeKey,
  entered: string,
  { hasNewTabLinks }: { readonly hasNewTabLinks: boolean },
): boolean {
  if (entered.trim() === '') {
    removeLinkAt(editor, key)
    return true
  }
  const href = toLinkHref(entered)
  if (href == null)
    return false
  editor.update(
    () => {
      const node = $getNodeByKey(key)
      if ($isLinkNode(node)) {
        $addUpdateTag(HISTORY_PUSH_TAG)
        node.setURL(href)
        node.setTarget(hasNewTabLinks ? '_blank' : null)
        node.setRel(hasNewTabLinks ? 'noopener noreferrer' : null)
      }
    },
    { discrete: true },
  )
  return true
}

/** 便于阅读的地址展示：去掉 http(s):// 与末尾斜杠。 */
export function displayUrl(url: string): string {
  return url.replace(/^https?:\/\//i, '').replace(/\/$/, '')
}

/** 在新标签页打开安全链接；不安全或无协议地址直接忽略。 */
export function openLinkInNewTab(url: string): void {
  if (isOpenableUrl(url))
    window.open(sanitizeUrl(url), '_blank', 'noopener,noreferrer')
}
