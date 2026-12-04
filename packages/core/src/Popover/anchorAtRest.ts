/**
 * 打开的浮层指着的控件按下时不缩（上游 usePopover 的 `holdAnchorAtRest`）。
 *
 * 浮层按锚点画在屏幕上的盒子定位，这个盒子带着变换，打开期间还会一直轮询。Button
 * 按下时缩到 0.98，锚点盒子跟着变，浮层就在按压中挪一下。浮层打开期间，锚点本身或
 * 包着锚点的可按控件（带 `data-astryx-pressable`）按下时不缩。几个浮层可以同时按住同一个控件，最后一个放开才恢复。
 */

const PRESSABLE = '[data-astryx-pressable]'

interface Hold {
  count: number
  previous: string
  priority: string
}

const holds = new WeakMap<HTMLElement, Hold>()

function holdControl(control: HTMLElement): () => void {
  const held = holds.get(control)
  if (held != null) {
    held.count++
  }
  else {
    holds.set(control, {
      count: 1,
      previous: control.style.getPropertyValue('transform'),
      priority: control.style.getPropertyPriority('transform'),
    })
    // 内联样式盖过按压规则里的 transform；按压的颜色反馈照常。
    control.style.setProperty('transform', 'none')
  }
  let isHeld = true
  return () => {
    if (!isHeld)
      return
    isHeld = false
    const hold = holds.get(control)
    if (hold == null || --hold.count > 0)
      return
    holds.delete(control)
    if (hold.previous === '')
      control.style.removeProperty('transform')
    else
      control.style.setProperty('transform', hold.previous, hold.priority)
  }
}

/**
 * 浮层打开期间按住锚点本身或包着锚点的可按控件。返回放开的函数。
 * Popover 组件包住触发器的那层容器不缩，按下里面的按钮不会挪动锚点盒子，不用按住。
 */
export function holdAnchorAtRest(anchor: HTMLElement): () => void {
  const control = anchor.closest<HTMLElement>(PRESSABLE)
  return control == null ? () => {} : holdControl(control)
}
