/**
 * @file editScript.ts
 * @output editScript：两个字符串序列之间的最短编辑脚本，供 diffTexts 和 inlineDiff 共用
 * @position CodeDiff 内部算法模块
 *
 * 首尾相同元素直接作为上下文；中段先尝试带回溯记录的 Myers 搜索（小改动更快），
 * 规模较大时切换到线性内存的双向 Myers 搜索，超过上限时退化为整块替换。
 */

export type EditOp
  = | { kind: 'context', a: number, b: number }
    | { kind: 'removed', a: number }
    | { kind: 'added', b: number }

/**
 * 逐行比较允许的最大编辑距离；超过时将变更中段作为整块替换展示。
 * 搜索只维护与输入长度成正比的数组，内存不会随该上限增长。
 */
export const MAX_EDIT_DISTANCE = 10_000

/**
 * 搜索工作量上限（变更中段行数 × 编辑数）。文件较长时会相应收紧编辑距离上限，
 * 50,000 行以内的文件仍可保留完整的 MAX_EDIT_DISTANCE。
 */
const MAX_SEARCH_WORK = 1_000_000_000

/**
 * 带回溯记录搜索的编辑数上限。多数改动较小，此时带回溯记录的搜索比线性内存版更快；
 * 回溯表按编辑数平方增长，在此上限下约占 4 MB。
 */
const TRACED_SEARCH_LIMIT = 1000

export interface EditScript {
  ops: EditOp[]
  /** 中段是否作为整块替换而非逐行比较。 */
  isReplacedBlock: boolean
}

export function editScript(
  a: ReadonlyArray<string>,
  b: ReadonlyArray<string>,
): EditScript {
  let head = 0
  while (head < a.length && head < b.length && a[head] === b[head]) {
    head++
  }
  let tailA = a.length
  let tailB = b.length
  while (tailA > head && tailB > head && a[tailA - 1] === b[tailB - 1]) {
    tailA--
    tailB--
  }

  const ops: EditOp[] = []
  for (let i = 0; i < head; i++) {
    ops.push({ kind: 'context', a: i, b: i })
  }
  const isOneSided = tailA === head || tailB === head
  const editLimit = Math.min(
    MAX_EDIT_DISTANCE,
    Math.floor(MAX_SEARCH_WORK / (tailA - head + (tailB - head))),
  )
  const middle = isOneSided
    ? null
    : (tracedEditScript(
        a,
        b,
        head,
        tailA,
        tailB,
        Math.min(TRACED_SEARCH_LIMIT, editLimit),
      ) ?? shortestEditScript(a, b, head, tailA, tailB, editLimit))
  if (middle != null) {
    for (const op of middle) {
      ops.push(op)
    }
  }
  else {
    for (let i = head; i < tailA; i++) {
      ops.push({ kind: 'removed', a: i })
    }
    for (let j = head; j < tailB; j++) {
      ops.push({ kind: 'added', b: j })
    }
  }
  for (let i = 0; tailA + i < a.length; i++) {
    ops.push({ kind: 'context', a: tailA + i, b: tailB + i })
  }
  return { ops, isReplacedBlock: middle == null && !isOneSided }
}

function shortestEditScript(
  a: ReadonlyArray<string>,
  b: ReadonlyArray<string>,
  start: number,
  endA: number,
  endB: number,
  maxEdits: number,
): EditOp[] | null {
  const ids = new Map<string, number>()
  const toIds = (lines: ReadonlyArray<string>, end: number): Int32Array => {
    const out = new Int32Array(end - start)
    for (let i = start; i < end; i++) {
      let id = ids.get(lines[i])
      if (id === undefined) {
        id = ids.size
        ids.set(lines[i], id)
      }
      out[i - start] = id
    }
    return out
  }
  const oldIds = toIds(a, endA)
  const newIds = toIds(b, endB)

  const surplus = new Int32Array(ids.size)
  for (const id of oldIds) {
    surplus[id]++
  }
  for (const id of newIds) {
    surplus[id]--
  }
  let minEdits = 0
  for (const count of surplus) {
    minEdits += Math.abs(count)
  }
  if (minEdits > maxEdits) {
    return null
  }
  const offset = oldIds.length + newIds.length + 1
  const forward = new Int32Array(2 * offset + 1)
  const backward = new Int32Array(2 * offset + 1)
  const ops: EditOp[] = []

  const meetingPoint = (
    aLo: number,
    aHi: number,
    bLo: number,
    bHi: number,
    limit: number,
  ): [number, number] | null => {
    const n = aHi - aLo
    const m = bHi - bLo
    const delta = n - m
    const isOdd = (delta & 1) !== 0
    forward[offset + 1] = 0
    backward[offset + 1] = 0
    for (let d = 0; d <= Math.ceil((n + m) / 2); d++) {
      if (2 * d - 1 > limit) {
        return null
      }
      for (let k = -d; k <= d; k += 2) {
        let x
          = k === -d
            || (k !== d && forward[offset + k - 1] < forward[offset + k + 1])
            ? forward[offset + k + 1]
            : forward[offset + k - 1] + 1
        let y = x - k
        while (x < n && y < m && oldIds[aLo + x] === newIds[bLo + y]) {
          x++
          y++
        }
        forward[offset + k] = x
        const back = delta - k
        if (
          isOdd
          && x <= n
          && y <= m
          && back >= 1 - d
          && back <= d - 1
          && x + backward[offset + back] >= n
        ) {
          return [aLo + x, bLo + y]
        }
      }
      if (2 * d > limit) {
        return null
      }
      for (let k = -d; k <= d; k += 2) {
        let x
          = k === -d
            || (k !== d && backward[offset + k - 1] < backward[offset + k + 1])
            ? backward[offset + k + 1]
            : backward[offset + k - 1] + 1
        let y = x - k
        while (x < n && y < m && oldIds[aHi - 1 - x] === newIds[bHi - 1 - y]) {
          x++
          y++
        }
        backward[offset + k] = x
        const front = delta - k
        if (
          !isOdd
          && x <= n
          && y <= m
          && front >= -d
          && front <= d
          && x + forward[offset + front] >= n
        ) {
          const meetX = forward[offset + front]
          return [aLo + meetX, bLo + meetX - front]
        }
      }
    }
    return null
  }

  const solve = (
    aLo: number,
    aHi: number,
    bLo: number,
    bHi: number,
    limit: number,
  ): boolean => {
    while (aLo < aHi && bLo < bHi && oldIds[aLo] === newIds[bLo]) {
      ops.push({ kind: 'context', a: start + aLo, b: start + bLo })
      aLo++
      bLo++
    }
    let tail = 0
    while (
      aHi - tail > aLo
      && bHi - tail > bLo
      && oldIds[aHi - 1 - tail] === newIds[bHi - 1 - tail]
    ) {
      tail++
    }
    const aEnd = aHi - tail
    const bEnd = bHi - tail
    if (aLo === aEnd || bLo === bEnd) {
      if (aEnd - aLo + (bEnd - bLo) > limit) {
        return false
      }
      for (let i = aLo; i < aEnd; i++) {
        ops.push({ kind: 'removed', a: start + i })
      }
      for (let j = bLo; j < bEnd; j++) {
        ops.push({ kind: 'added', b: start + j })
      }
    }
    else {
      const point = meetingPoint(aLo, aEnd, bLo, bEnd, limit)
      if (
        point == null
        || !solve(aLo, point[0], bLo, point[1], Infinity)
        || !solve(point[0], aEnd, point[1], bEnd, Infinity)
      ) {
        return false
      }
    }
    for (let t = tail; t > 0; t--) {
      ops.push({ kind: 'context', a: start + aHi - t, b: start + bHi - t })
    }
    return true
  }

  if (!solve(0, oldIds.length, 0, newIds.length, maxEdits)) {
    return null
  }
  return removalsFirst(ops)
}

function removalsFirst(ops: EditOp[]): EditOp[] {
  const sorted: EditOp[] = []
  const added: EditOp[] = []
  for (const op of ops) {
    if (op.kind === 'added') {
      added.push(op)
      continue
    }
    if (op.kind === 'context') {
      for (const addedOp of added) {
        sorted.push(addedOp)
      }
      added.length = 0
    }
    sorted.push(op)
  }
  for (const addedOp of added) {
    sorted.push(addedOp)
  }
  return sorted
}

function tracedEditScript(
  a: ReadonlyArray<string>,
  b: ReadonlyArray<string>,
  start: number,
  endA: number,
  endB: number,
  maxEdits: number,
): EditOp[] | null {
  const n = endA - start
  const m = endB - start
  const max = n + m
  const offset = max + 1
  const v = new Int32Array(2 * max + 3)
  const trace: Int32Array[] = []

  let done = false
  for (let d = 0; d <= max && !done; d++) {
    if (d > maxEdits) {
      return null
    }
    trace.push(v.slice(offset - d, offset + d + 1))
    for (let k = -d; k <= d; k += 2) {
      let x
        = k === -d || (k !== d && v[offset + k - 1] < v[offset + k + 1])
          ? v[offset + k + 1]
          : v[offset + k - 1] + 1
      let y = x - k
      while (x < n && y < m && a[start + x] === b[start + y]) {
        x++
        y++
      }
      v[offset + k] = x
      if (x >= n && y >= m) {
        done = true
        break
      }
    }
  }

  const ops: EditOp[] = []
  let x = n
  let y = m
  for (let d = trace.length - 1; d >= 0; d--) {
    const vd = trace[d]
    const at = (k: number): number => vd[k + d] ?? 0
    const k = x - y
    const prevK
      = k === -d || (k !== d && at(k - 1) < at(k + 1)) ? k + 1 : k - 1
    const prevX = at(prevK)
    const prevY = prevX - prevK
    while (x > prevX && y > prevY) {
      x--
      y--
      ops.push({ kind: 'context', a: start + x, b: start + y })
    }
    if (d > 0) {
      if (x === prevX) {
        ops.push({ kind: 'added', b: start + prevY })
      }
      else {
        ops.push({ kind: 'removed', a: start + prevX })
      }
    }
    x = prevX
    y = prevY
  }
  ops.reverse()
  return ops
}
