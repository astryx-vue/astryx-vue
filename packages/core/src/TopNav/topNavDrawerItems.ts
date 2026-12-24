import type { VNode } from 'vue'
import { Comment, Fragment } from 'vue'

const topNavTypes = new WeakSet<object>()

/** 登记 TopNav 组件定义，供 AppShell 在不静态引入 TopNav 的前提下识别其插槽内容。 */
export function markTopNavType(type: object): void {
  topNavTypes.add(type)
}

function unwrapSingleVNode(nodes: VNode[]): VNode | null {
  const meaningful = nodes.filter(node => node.type !== Comment)
  if (meaningful.length !== 1)
    return null
  const only = meaningful[0]
  if (only.type === Fragment && Array.isArray(only.children))
    return unwrapSingleVNode(only.children as VNode[])
  return only
}

function hasSlotValue(value: unknown): boolean {
  return typeof value === 'function'
}

/**
 * 判断 `topNav` 插槽中的 TopNav 是否自身带有可放进手机抽屉的条目。
 * 非 TopNav 元素（例如业务封装组件）保守视作有条目。
 */
export function topNavHasDrawerItems(nodes: VNode[] | undefined): boolean {
  if (!nodes || nodes.length === 0)
    return false
  const node = unwrapSingleVNode(nodes)
  if (node == null || typeof node.type !== 'object' || node.type == null || !topNavTypes.has(node.type))
    return true
  const children = node.children
  if (children == null || typeof children !== 'object' || Array.isArray(children))
    return false
  const slots = children as Record<string, unknown>
  return hasSlotValue(slots.start) || hasSlotValue(slots.default) || hasSlotValue(slots.center)
}
