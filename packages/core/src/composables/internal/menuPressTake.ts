/**
 * @file menuPressTake.ts
 * @output registerMenuPressTake、takeMenuPress：按压模型接管一次它没看见开始的鼠标按压
 * @position 内部。`useMenuPress` 为它返回的每个模型登记接管函数，DropdownMenu 在显示时调用；
 *   不经过 `useMenuPress` 的公开返回值
 */

const takers = new WeakMap<object, (down: PointerEvent) => boolean>()

/** 给 `press`（`useMenuPress` 的返回值）登记它的接管函数。 */
export function registerMenuPressTake(press: object, take: (down: PointerEvent) => boolean): void {
  takers.set(press, take)
}

/**
 * 让 `press` 按触发器的规则接管 `down` 这次鼠标按压：之后松开在哪一行就执行哪一行，
 * 打开后很快在外面松开菜单保持打开。会调一次它的 `onTriggerPress`。返回接管了没有。
 */
export function takeMenuPress(press: object, down: PointerEvent): boolean {
  return takers.get(press)?.(down) ?? false
}
