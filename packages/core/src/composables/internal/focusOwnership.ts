/**
 * @file focusOwnership.ts
 * @input 一个元素或节点
 * @output ownsFocus：元素是否隔着影子宿主和 iframe 真正拿着焦点；
 *   isFocusUnclaimed：替换上来的元素能不能拿焦点而不挤走别的主人
 * @position useFocusAcrossSwap 在元素被换掉前后读它们，决定要不要把焦点交给新元素
 */

import { isFocusDetached } from './focusReturn.js'

function focusRoot(node: Node): Document | ShadowRoot | null {
  const root = node.getRootNode()
  return 'activeElement' in root ? root as Document | ShadowRoot : null
}

function isShadowRoot(root: Document | ShadowRoot): root is ShadowRoot {
  return 'host' in root
}

/** 元素是否隔着影子宿主和 iframe 拿着焦点。iframe 失去焦点后它的文档可能还留着 activeElement。 */
export function ownsFocus(element: Element): boolean {
  const root = focusRoot(element)
  if (root == null || root.activeElement !== element)
    return false
  const owner = isShadowRoot(root) ? root.host : root.defaultView?.frameElement
  return owner == null || ownsFocus(owner)
}

/** 焦点在 `doc` 里哪儿都不在，或者在 `surface` 里。 */
function isFocusLost(surface: Element | null, doc: Document): boolean {
  return isFocusDetached(doc) || (surface != null && doc.activeElement != null && surface.contains(doc.activeElement))
}

/**
 * 替换上来的元素能不能拿焦点而不挤走别的主人：从它所在的树一路往外，每一层的焦点都掉了，
 * 或者正好落在通向它的那个 iframe 上。影子树里焦点落在宿主自己身上时说不清是谁选的，不去恢复。
 */
export function isFocusUnclaimed(node: Node): boolean {
  let root = focusRoot(node)
  let surface: Element | null = null
  while (root != null) {
    if (isShadowRoot(root)) {
      if (root.activeElement != null)
        return surface != null && surface.contains(root.activeElement) && ownsFocus(root.host)
      surface = null
      root = focusRoot(root.host)
    }
    else {
      if (!isFocusLost(surface, root))
        return false
      const frame = root.defaultView?.frameElement
      if (frame == null)
        return true
      surface = frame
      root = focusRoot(frame)
    }
  }
  return false
}
