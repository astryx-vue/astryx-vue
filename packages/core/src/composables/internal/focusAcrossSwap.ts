import { nextTick, watch } from 'vue'
import { isFocusUnclaimed, ownsFocus } from './focusOwnership.js'

/** 模板 ref 可能拿到组件实例（自定义链接组件），这时取它的根元素。 */
function asElement(value: unknown): HTMLElement | null {
  if (value instanceof HTMLElement)
    return value
  const root = (value as { $el?: unknown } | null | undefined)?.$el
  return root instanceof HTMLElement ? root : null
}

/**
 * 切换 `swapped` 会让 `root` 里某个元素被换成另一个元素（比如禁用后用普通
 * `<a>` 代替路由链接组件）。切换前焦点就在它身上的话，换完后把焦点交给新元素，
 * 不让它掉回页面；焦点本来在别处则不去抢。
 *
 * `selector` 为 `null` 时 `root()` 自己就是会被换掉的元素（组件根元素随 prop 换标签的情况）。
 * 焦点归属隔着影子宿主和 iframe 判断：影子树里拿着焦点的元素被换掉，焦点照样跟过去；
 * 换完时焦点已经被别处拿走（应用自己聚焦了别的控件），就不去抢。
 *
 * `getFallbackTarget` 给出换完后没有新元素接手时拿焦点的元素，比如替换项渲染进了
 * 页面里已有的菜单：原元素已离开页面、后备元素在页面上且焦点没被别处拿走时，聚焦后备元素。
 */
export function useFocusAcrossSwap(
  root: () => unknown,
  selector: string | null,
  swapped: () => unknown,
  { getFallbackTarget }: { getFallbackTarget?: () => HTMLElement | null } = {},
): void {
  function find(): HTMLElement | null {
    const element = asElement(root())
    if (element == null || selector == null)
      return element
    return element.querySelector<HTMLElement>(selector)
  }

  watch(swapped, () => {
    const before = find()
    if (before == null || !ownsFocus(before))
      return
    void nextTick(() => {
      if (before.isConnected)
        return
      const found = find()
      const after = found?.isConnected === true ? found : getFallbackTarget?.()
      if (after == null || after === before || !after.isConnected)
        return
      if (isFocusUnclaimed(after))
        after.focus({ preventScroll: true })
    })
  }, { flush: 'pre' })
}
