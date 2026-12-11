import { hasInteractiveAncestor, hasTextSelection } from '../../composables/useClickableContainer.js'

/**
 * 这一下点在行里的控件（按钮、链接、表单、展开摘要、菜单勾选项、可编辑文字……）上，
 * 或者结束的是一段文字选择，就不该再触发行展开。只看行里面：整张表放在可编辑区域里时，
 * 那个区域在表外，点行照样展开。
 */
export function isInteractiveRowClick(event: MouseEvent): boolean {
  const row = event.currentTarget
  const target = event.target
  if (!(row instanceof HTMLElement) || !(target instanceof Element))
    return true
  if (target !== row && hasInteractiveAncestor(target, row))
    return true
  return hasTextSelection(row)
}
