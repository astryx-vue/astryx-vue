/** 结果数的显示文字：数字走本地化的“N 个结果”，字符串原样，没给就空。 */
export function resultCountText(count: number | string | undefined | null, format: (count: number) => string): string {
  if (count == null)
    return ''
  return typeof count === 'number' ? format(count) : count
}

/** 给了 `menuWidth` 时菜单取这个宽度，上限是视口留白；`base` 里的最小宽度（锚点宽度）照旧，所以菜单不会窄于输入框。 */
export function menuStyleWithWidth<T extends object>(base: T, menuWidth: number | undefined | null): T | (T & Record<'width', string>) {
  if (menuWidth == null)
    return base
  return { ...base, width: `min(${menuWidth}px, var(--astryx-layer-max-inline-size, calc(100vw - 32px)))` }
}
