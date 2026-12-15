/**
 * @file radioGroupTabStop.ts
 * @input 单选组的元素和组内单选框共用的 `name`
 * @output useRadioGroupTabStop：让整组只占一个 Tab 停靠点的按键和失焦处理；
 *   keepFirstRadioInTabOrder：一个都没选中时只留第一个单选框在 Tab 顺序里
 * @position 组内是共用一个 `name` 的原生单选框的组件（SelectableCardGroup）共用
 */

/**
 * 单选组只该占一个 Tab 停靠点，但 Chromium 有时会让 Tab 停在组里另一个单选框上：
 * 脚本聚焦了一个单选框、而选中的那个排在后面时，或者组重渲染时改写了单选框的 `name`、而一个都没选中时。
 * 每按一次 Tab，组里其余的单选框暂时移出 Tab 顺序，Tab 就离开整组；按键之后、下一次按键之前、
 * 以及焦点离开时再放回去。
 */
export function useRadioGroupTabStop(name: () => string): {
  onKeyDown: (event: KeyboardEvent) => void
  onBlur: () => void
} {
  let pendingRestore: (() => void) | null = null

  function restore(): void {
    const pending = pendingRestore
    pendingRestore = null
    pending?.()
  }

  function onKeyDown(event: KeyboardEvent): void {
    if (event.key !== 'Tab' || event.ctrlKey || event.metaKey)
      return
    restore()
    const group = event.currentTarget
    const from = event.target
    // 组嵌在另一组的选项里时，按键会冒泡到外层组；每组只管自己的单选框。
    // 不用 instanceof：组可能渲染在另一个窗口里（同源 iframe），那里的元素类不同。
    if (group == null || from == null || typeof (from as Element).matches !== 'function')
      return
    const radioName = name()
    if (!(from as Element).matches('input[type="radio"]') || (from as HTMLInputElement).name !== radioName)
      return
    const others = Array.from((group as Element).querySelectorAll<HTMLInputElement>('input[type="radio"]'))
      .filter(radio => radio !== from && radio.name === radioName)
    if (others.length === 0)
      return
    const saved = others.map(radio => [radio, radio.getAttribute('tabindex')] as const)
    for (const radio of others)
      radio.tabIndex = -1
    pendingRestore = () => {
      for (const [radio, tabIndex] of saved) {
        if (tabIndex == null)
          radio.removeAttribute('tabindex')
        else
          radio.setAttribute('tabindex', tabIndex)
      }
    }
    setTimeout(restore, 0)
  }

  return { onKeyDown, onBlur: restore }
}

/**
 * 清空之后、一个都没选中时，Chromium 可能让 Tab 停在组里另一个单选框上。
 * 组里名为 `name` 的单选框都没勾选时，只留第一个在 Tab 顺序里，Tab 进组就落在它上面；
 * 勾选的单选框自己设 `tabindex`。
 */
export function keepFirstRadioInTabOrder(group: Element, name: string): void {
  const radios = Array.from(group.querySelectorAll<HTMLInputElement>('input[type="radio"]'))
    .filter(radio => radio.name === name)
  if (radios.some(radio => radio.checked))
    return
  radios.forEach((radio, index) => {
    if (index === 0)
      radio.removeAttribute('tabindex')
    else
      radio.tabIndex = -1
  })
}
