/** 表头格子的三个内联尺寸：宽度、最小宽度、最大宽度。 */
export type InlineSizes = readonly [width: string, minWidth: string, maxWidth: string]

function readInlineSizes(element: HTMLElement): InlineSizes {
  return [element.style.width, element.style.minWidth, element.style.maxWidth]
}

function setInlineSizes(element: HTMLElement, sizes: InlineSizes): void {
  element.style.width = sizes[0]
  element.style.minWidth = sizes[1]
  element.style.maxWidth = sizes[2]
}

/**
 * 指针拖动期间一个表头格子的尺寸。
 * 拖动把每个尺寸写成 `calc(<n>px)`，这样 Vue 在拖动中重新渲染写进同样的像素时，
 * 也能和拖动自己的写入区分开。
 */
export interface HeldCell {
  element: HTMLElement
  /** 拖动前的尺寸；拖动期间别处写进的值会替换对应的那一项。 */
  restore: InlineSizes
  /** 拖动最后一次写入的尺寸；还没写过时为 `null`。 */
  written: InlineSizes | null
}

export function holdCell(element: HTMLElement): HeldCell {
  return { element, restore: readInlineSizes(element), written: null }
}

/** 取消时要还给格子的尺寸：拖动期间别处写进的值保留，其余回到拖动前。 */
export function restoredSizes(cell: HeldCell): InlineSizes {
  const written = cell.written
  if (written == null)
    return cell.restore
  const current = readInlineSizes(cell.element)
  return [
    current[0] === written[0] ? cell.restore[0] : current[0],
    current[1] === written[1] ? cell.restore[1] : current[1],
    current[2] === written[2] ? cell.restore[2] : current[2],
  ]
}

/** 拖动中把格子固定在 `pixels` 宽。 */
export function holdCellWidth(cell: HeldCell, pixels: string): void {
  cell.restore = restoredSizes(cell)
  const marked = `calc(${pixels})`
  setInlineSizes(cell.element, [marked, marked, marked])
  cell.written = readInlineSizes(cell.element)
}

/** 松手后把拖动留下的尺寸换成普通像素值；别处写进的值不动。 */
export function releaseCell(cell: HeldCell): void {
  const written = cell.written
  if (written == null)
    return
  const current = readInlineSizes(cell.element)
  const plain = (size: string): string => size.replace(/^calc\((.*)\)$/, '$1')
  setInlineSizes(cell.element, [
    current[0] === written[0] ? plain(current[0]) : current[0],
    current[1] === written[1] ? plain(current[1]) : current[1],
    current[2] === written[2] ? plain(current[2]) : current[2],
  ])
}

/** 取消拖动：每个格子回到拖动前的尺寸，包括 Table 写进的声明宽度和最小宽度。 */
export function restoreCell(cell: HeldCell): void {
  setInlineSizes(cell.element, restoredSizes(cell))
}
