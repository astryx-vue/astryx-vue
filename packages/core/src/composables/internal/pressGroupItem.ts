/**
 * 组跟踪的动作身上的标记，单独放在这里，不带任何依赖：
 * 单独用的按钮和切换按钮读这个标记时，不用把组的按压跟踪和它背后的触摸运行时一起加载。
 */

/** 按钮组、提示对话框跟踪滑动的动作带这个标记，值是组跟踪的指针类型，比如 `touch pen`。 */
export const PRESS_GROUP_ITEM_ATTRIBUTE = 'data-astryx-press-group-item'

/** 组跟踪手指和笔的滑动；鼠标保持原生按钮的行为。 */
export const GROUP_PRESS_POINTERS: readonly string[] = ['touch', 'pen']

/** 摊到组跟踪的每个动作上的标记。 */
export function pressGroupItemProps(pointerTypes: readonly string[] = GROUP_PRESS_POINTERS): Readonly<Record<string, string>> {
  return { [PRESS_GROUP_ITEM_ATTRIBUTE]: pointerTypes.join(' ') }
}
