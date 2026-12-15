import { currentGesture } from '../composables/internal/gestureCounter.js'

export interface BrowserMenuHandOff {
  /** 底部面板没加载出来时调用：下一次右键或长按交给浏览器。 */
  arm: () => void
  /**
   * 这次右键或长按是不是交给浏览器的那一次。第一次问到时用掉交接，同一次手势里再问
   * （报桌面平台的安卓浏览器上，长按既触发长按识别，又发出 `contextmenu`）答案不变。
   */
  handsToBrowser: () => boolean
}

/**
 * ContextMenu 的底部面板加载失败后，下一次右键或长按不拦，留给浏览器自己的右键菜单或长按菜单，
 * 用户手里总有一个能用的菜单；再下一次照常打开面板，面板也重新加载。
 */
export function createBrowserMenuHandOff(): BrowserMenuHandOff {
  let isArmed = false
  let handOffGesture: number | null = null

  return {
    arm: () => {
      isArmed = true
    },
    handsToBrowser: () => {
      const gesture = currentGesture()
      if (isArmed) {
        isArmed = false
        handOffGesture = gesture
      }
      return handOffGesture === gesture
    },
  }
}
