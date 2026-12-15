import { describe, expect, it } from 'vitest'
import { GLIDING_ATTRIBUTE, markGlidingRows, rowEdge } from './glidingDivider.js'

describe('markGlidingRows', () => {
  it('marks the moving rows and carries their divider while they move, and clears both after', async () => {
    const body = document.createElement('tbody')
    // 每行：一个固定列的格子，后面两个跟着滚动的格子。
    const rows = [0, 1, 2, 3, 4].map(() => {
      const row = document.createElement('tr')
      const pinned = document.createElement('td')
      pinned.classList.add('astryx-table__sticky')
      row.append(pinned, document.createElement('td'), document.createElement('td'))
      body.append(row)
      return row
    })
    // 移动的行里嵌套的表格保留自己的分隔线。
    const nested = document.createElement('table')
    nested.innerHTML = '<tbody><tr><td></td></tr></tbody>'
    rows[2]!.children[1]!.append(nested)
    const cellMarks = (row: HTMLTableRowElement) =>
      [...row.children].map(cell => cell.getAttribute('data-astryx-cell-gliding'))
    const table = document.createElement('table')
    table.append(body)
    document.body.append(table)
    let finish = (): void => {}
    const glide = {
      finished: new Promise<void>((resolve) => {
        finish = resolve
      }),
    } as unknown as Animation
    // 变化的是第 1 行；第 2、3 行在滑，第 4 行不动。
    const moving = new Set<Element>([rows[2]!, rows[3]!])
    const glideOf = (element: Element) => moving.has(element) ? glide : null

    const edges = new Map(rows.map(row => [row, rowEdge(row)!] as const))
    const done = markGlidingRows(rows[1]!, edges, null, glideOf)
    expect(rows.map(row => row.hasAttribute(GLIDING_ATTRIBUTE))).toEqual([false, false, true, true, false])
    expect(rows[2]!.style.getPropertyValue('--_table-row-glide-width')).toBe('0px')
    // 每个跟着滚动的格子以自己为参照画自己那一段线；固定列的格子不画；嵌套表格的格子不做标记。
    expect(cellMarks(rows[2]!)).toEqual(['', 'line', 'line'])
    for (const cell of [...rows[2]!.children].slice(1) as HTMLElement[]) {
      expect(cell.style.position).toBe('relative')
      expect(cell.style.overflowX).toBe('clip')
      expect(cell.style.overflowY).toBe('visible')
    }
    expect((rows[2]!.children[0] as HTMLElement).style.position).toBe('')
    // 线从格子的内边距盒底边起画，和固定列格子的线落在同一个像素上。
    expect(rows[2]!.style.getPropertyValue('--_table-row-glide-offset')).toBe('0px')
    expect(cellMarks(rows[4]!)).toEqual([null, null, null])
    expect(nested.querySelector('td')?.hasAttribute('data-astryx-cell-gliding')).toBe(false)

    finish()
    await done
    expect(rows.some(row => row.hasAttribute(GLIDING_ATTRIBUTE))).toBe(false)
    expect(rows[2]!.style.getPropertyValue('--_table-row-glide-width')).toBe('')
    expect(cellMarks(rows[2]!)).toEqual([null, null, null])
    for (const cell of [...rows[2]!.children].slice(1) as HTMLElement[]) {
      expect(cell.style.position).toBe('')
      expect(cell.style.overflowX).toBe('')
      expect(cell.style.overflowY).toBe('')
    }
    table.remove()
  })

  it('lets a panel playing in draw one line for its row against the row', async () => {
    const body = document.createElement('tbody')
    const panel = document.createElement('tr')
    const pinned = document.createElement('td')
    pinned.classList.add('astryx-table__sticky')
    const kept = document.createElement('td')
    kept.style.overflowX = 'hidden'
    panel.append(pinned, kept, document.createElement('td'))
    body.append(panel)
    const table = document.createElement('table')
    table.append(body)
    document.body.append(table)
    let finish = (): void => {}
    const animation = {
      finished: new Promise<void>((resolve) => {
        finish = resolve
      }),
    } as unknown as Animation

    const done = markGlidingRows(panel, new Map([[panel, rowEdge(panel)!]]), { row: panel, animation, offset: 3 }, () => null)
    expect([...panel.children].map(cell => cell.getAttribute('data-astryx-cell-gliding'))).toEqual(['', 'line', ''])
    expect(kept.style.position).toBe('')
    expect(kept.style.overflowX).toBe('hidden')
    expect(panel.style.getPropertyValue('--_table-row-glide-offset')).toBe('3px')

    finish()
    await done
    expect(kept.style.overflowX).toBe('hidden')
    table.remove()
  })

  it('reads no edge from a row that is already carrying its line', () => {
    const row = document.createElement('tr')
    row.append(document.createElement('td'))
    expect(rowEdge(row)).not.toBeNull()
    row.setAttribute(GLIDING_ATTRIBUTE, '')
    expect(rowEdge(row)).toBeNull()
  })
})
