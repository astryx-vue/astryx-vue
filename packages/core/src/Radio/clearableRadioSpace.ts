/**
 * 可清空单选组中，处理已选中项上的 Space 按键。
 * 浏览器不会在已选中的单选框按 Space 时触发 click，因此这里补发一次 click，由 click 统一执行清空。
 * 按住 Space 产生的自动重复按键会被拦下，防止松开按键的 keyup 再次选中同一项。
 */
export function handleClearableRadioSpace(
  event: KeyboardEvent,
  isChecked: boolean,
): void {
  if (event.repeat) {
    event.preventDefault()
  }
  else if (isChecked) {
    event.preventDefault()
    ;(event.currentTarget as HTMLInputElement).click()
  }
}
