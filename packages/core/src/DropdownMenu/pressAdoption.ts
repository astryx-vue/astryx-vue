import type { MenuPress } from '../composables/useMenuPress.js'
import { listenForGestures, unclaimedMousePressInFlight } from '../composables/internal/gestureCounter.js'
import { takeMenuPress } from '../composables/internal/menuPressTake.js'

/** 菜单接管一次显示前就按下的鼠标按压。 */
export interface PressAdoption {
  /** 触发器那一侧的回调正在被接管调用：这不是按在触发器上，菜单不开也不关。 */
  isTaking: () => boolean
  /**
   * 菜单在一次鼠标按压期间显示出来（父级在按压中把受控菜单打开、菜单在按压下直接挂载为打开）时调：
   * 按触发器的规则接管这次按压，松开在哪一行就执行哪一行，很快在外面松开菜单保持打开。
   * 只接没被别的菜单接管、而且是 core 读到的最后一下输入的鼠标按压。
   */
  take: (press: MenuPress) => void
  /** 触发器挂上时调：在它的文档上装好手势监听，页面上的第一次按压也接得住。 */
  listen: (trigger: Element | null) => void
}

export function createPressAdoption(): PressAdoption {
  let isTaking = false
  return {
    isTaking: () => isTaking,
    listen(trigger) {
      if (trigger != null)
        listenForGestures(trigger.ownerDocument)
    },
    take(press) {
      const down = unclaimedMousePressInFlight()
      if (down == null)
        return
      isTaking = true
      try {
        takeMenuPress(press, down)
      }
      finally {
        isTaking = false
      }
    },
  }
}
