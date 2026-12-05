import { isFocusDetached } from '../../composables/internal/focusReturn.js'
import { subscribeInput } from '../../utils/inputStream'

/**
 * 没有遮罩的面板记着焦点最后在它里面的哪个元素，直到焦点挪出去。
 *
 * 和面板一起关掉的内容在关闭读焦点之前就离开了文档，焦点掉到 body 上；只看
 * `activeElement` 会以为人早已离开面板，焦点就不还给打开者。这条记录说明焦点
 * 当时还在面板里。模态面板总是归还焦点，用不着它。
 */
export interface SheetFocusNote {
  /** 开始记：面板以非模态呈现时调用。 */
  start: (dialog: HTMLDialogElement) => void
  /** 停止并忘掉记录。 */
  stop: () => void
  /** 焦点是不是还算在面板里：在里面，或者记下的元素已被移除、焦点掉到了 body 上。 */
  isFocusInside: (dialog: HTMLDialogElement) => boolean
}

export function createSheetFocusNote(): SheetFocusNote {
  let focused: Node | null = null
  let stopPageWatch: (() => void) | null = null
  let stopDialogWatch: (() => void) | null = null

  function forget(): void {
    focused = null
    stopPageWatch?.()
    stopPageWatch = null
  }

  function start(dialog: HTMLDialogElement): void {
    stop()
    const view = dialog.ownerDocument.defaultView
    const onFocusIn = (event: FocusEvent): void => {
      focused = event.target as Node
      // 记着的时候，焦点落到页面上就忘掉；元素被移除后不再发 blur，所以盯的是页面。
      if (stopPageWatch == null && view != null) {
        stopPageWatch = subscribeInput(view, 'focusin', (page) => {
          if (page.target instanceof Node && !dialog.contains(page.target))
            forget()
        })
      }
    }
    const onFocusOut = (event: FocusEvent): void => {
      const to = event.relatedTarget
      if (to instanceof Node && dialog.contains(to))
        return
      const from = event.target as Node
      if (to != null) {
        if (focused === from)
          forget()
        return
      }
      // 焦点去了 body。还在页面里的元素是被页面上的一下按压夺走的焦点，被移除的不是。
      // 切标签页或切应用也会让它失焦，但那时页面没有焦点，人并没有离开面板。
      queueMicrotask(() => {
        if (from.isConnected && from.ownerDocument?.hasFocus() && focused === from)
          forget()
      })
    }
    dialog.addEventListener('focusin', onFocusIn)
    dialog.addEventListener('focusout', onFocusOut)
    stopDialogWatch = () => {
      dialog.removeEventListener('focusin', onFocusIn)
      dialog.removeEventListener('focusout', onFocusOut)
    }
  }

  function stop(): void {
    forget()
    stopDialogWatch?.()
    stopDialogWatch = null
  }

  function isFocusInside(dialog: HTMLDialogElement): boolean {
    const doc = dialog.ownerDocument
    return dialog.contains(doc.activeElement)
      || (focused != null && !focused.isConnected && isFocusDetached(doc))
  }

  return { start, stop, isFocusInside }
}
