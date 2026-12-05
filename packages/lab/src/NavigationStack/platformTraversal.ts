/**
 * 浏览器刚刚自己给一次历史前进或后退播过动画（Safari 的边缘滑动、主屏幕网页应用的返回手势）时，
 * 会在 Navigation API 的 `navigate` 事件和 `popstate` 上带 `hasUAVisualTransition`。
 * 标记保留两帧，足够应用提交这次前进或后退引起的路径变化。`take` 读出标记并清掉，只管一次转场。
 * `attach` 在元素所在的 window 上监听，返回移除函数。
 */
export interface PlatformAnimatedTraversal {
  attach: (element: Element) => () => void
  take: () => boolean
}

export function createPlatformAnimatedTraversal(): PlatformAnimatedTraversal {
  let marked = false
  return {
    attach(element) {
      const view = element.ownerDocument.defaultView
      if (view == null)
        return () => {}
      let frame = 0
      const mark = (event: Event): void => {
        if (Reflect.get(event, 'hasUAVisualTransition') !== true)
          return
        marked = true
        view.cancelAnimationFrame(frame)
        frame = view.requestAnimationFrame(() => {
          frame = view.requestAnimationFrame(() => {
            marked = false
          })
        })
      }
      // 在 window 上用捕获阶段，赶在应用自己的 popstate 监听提交路径变化之前。
      view.addEventListener('popstate', mark, { capture: true })
      const historyNavigation: unknown = Reflect.get(view, 'navigation')
      const navigationTarget = historyNavigation instanceof view.EventTarget ? historyNavigation : null
      navigationTarget?.addEventListener('navigate', mark)
      return () => {
        view.cancelAnimationFrame(frame)
        // 清标记的那一帧不会再跑，在这里清掉。
        marked = false
        view.removeEventListener('popstate', mark, { capture: true })
        navigationTarget?.removeEventListener('navigate', mark)
      }
    },
    take() {
      const was = marked
      marked = false
      return was
    },
  }
}
