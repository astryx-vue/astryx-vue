import type { FocusWithin } from '../../../composables/internal/focusLeaving.js'
import { moveFocusLeftBehind } from '../../../composables/internal/focusLeaving.js'
import { trackInteractionModality } from '../../../composables/internal/interactionModality.js'
import { FOCUSABLE_SELECTOR } from '../../../layer/focus.js'
import { containsAlongFlatTree, parentAcrossShadow } from '../../../utils/flatTree.js'
import { isRtlElement } from '../../../utils/isRtlElement.js'
import {
  GRID_OBSERVED_MUTATIONS,
  isCandidate,
  noteRowFocusWithin,
  queryRow,
} from './gridDom.js'
import { handleGridControlKey, handleGridRowKey } from './gridKeys.js'

type RowKey = string | number | undefined

interface RowRecord {
  key: RowKey
  /** 每个被托管控件原本的 `tabindex` 值（未设置时为 null）。 */
  controls: Map<HTMLElement, string | null>
}

export interface GridController {
  rowRef: (key: RowKey) => (element: HTMLTableRowElement | null) => void
  handleKeyDown: (event: KeyboardEvent) => void
  handleFocus: (event: FocusEvent) => void
  bindViewport: (element: HTMLElement | null) => void
  flush: () => void
  dispose: () => void
  tableAttrs: () => Record<string, string | undefined>
}

/**
 * 单个网格表格的行登记、漫游 Tab stop、行内控件管理与键盘导航控制器。
 * 直接操作 DOM 的 `tabindex`，切换焦点停靠点时不触发任何行重新渲染。
 */
export function createGridController(): GridController {
  const rows = new Map<HTMLTableRowElement, RowRecord>()
  const keyToRow = new Map<RowKey, HTMLTableRowElement>()
  const rowRefs = new Map<RowKey, (element: HTMLTableRowElement | null) => void>()
  const detaching = new Map<HTMLTableRowElement, { note: FocusWithin | null, position: number }>()

  let stopKey: RowKey
  let stopPosition = 0
  let pendingRepair: { note: FocusWithin, position: number } | null = null
  let isSyncQueued = false
  let observer: MutationObserver | null = null
  let observedBody: Element | null = null
  let observedShadowRoots = new WeakSet<ShadowRoot>()
  let ownWrites = new WeakMap<Element, [string | null, string | null][]>()
  let viewport: HTMLElement | null = null

  function rowOrder(): HTMLTableRowElement[] {
    for (const row of rows.keys()) {
      const body = row.parentElement
      if (body != null) {
        return Array.from(body.children).filter(
          (child): child is HTMLTableRowElement => rows.has(child as HTMLTableRowElement),
        )
      }
    }
    return []
  }

  function rowOf(node: Node | null): HTMLTableRowElement | null {
    for (let current = node; current != null; current = parentAcrossShadow(current)) {
      if (rows.has(current as HTMLTableRowElement))
        return current as HTMLTableRowElement
    }
    return null
  }

  function writeTabIndex(element: HTMLElement, value: string | null): void {
    const current = element.getAttribute('tabindex')
    if (current === value)
      return
    if (observer != null) {
      const writes = ownWrites.get(element) ?? []
      writes.push([current, value])
      ownWrites.set(element, writes)
    }
    if (value == null)
      element.removeAttribute('tabindex')
    else
      element.setAttribute('tabindex', value)
  }

  function noteOwnValue(element: HTMLElement, changes: MutationRecord[]): void {
    const writes = ownWrites.get(element) ?? []
    let ownValue: string | null | undefined
    changes.forEach((change, index) => {
      const value = index + 1 < changes.length ? changes[index + 1]!.oldValue : element.getAttribute('tabindex')
      const write = writes[0]
      if (write != null && write[0] === change.oldValue && write[1] === value)
        writes.shift()
      else
        ownValue = value
    })
    const ownerRow = rowOf(element)
    const controls = ownerRow == null ? undefined : rows.get(ownerRow)?.controls
    if (ownValue !== undefined && controls?.has(element))
      controls.set(element, ownValue)
  }

  function releaseDepartedControls(row: HTMLTableRowElement): void {
    const controls = rows.get(row)?.controls
    if (controls == null)
      return
    for (const [element, original] of controls) {
      if (!containsAlongFlatTree(row, element)) {
        if (element.getAttribute('tabindex') === '-1')
          writeTabIndex(element, original)
        controls.delete(element)
      }
    }
  }

  function observeShadowRoot(root: ShadowRoot): void {
    if (observer != null && !observedShadowRoots.has(root)) {
      observedShadowRoots.add(root)
      observer.observe(root, GRID_OBSERVED_MUTATIONS)
    }
  }

  function manageControls(row: HTMLTableRowElement, shouldReleaseDeparted = true): void {
    const record = rows.get(row)
    if (record == null)
      return
    if (shouldReleaseDeparted)
      releaseDepartedControls(row)
    const shadowRoots: ShadowRoot[] = []
    for (const element of queryRow(row, FOCUSABLE_SELECTOR, shadowRoots)) {
      if (!isCandidate(row, element))
        continue
      if (!record.controls.has(element))
        record.controls.set(element, element.getAttribute('tabindex'))
    }
    for (const root of shadowRoots)
      observeShadowRoot(root)
    for (const [element, original] of record.controls) {
      if (!isCandidate(row, element)) {
        writeTabIndex(element, original)
        record.controls.delete(element)
      }
      else if (original !== '-1') {
        writeTabIndex(element, '-1')
      }
    }
  }

  function restoreControls(record: RowRecord): void {
    for (const [element, original] of record.controls)
      writeTabIndex(element, original)
    record.controls.clear()
  }

  function handleRecords(records: readonly MutationRecord[]): void {
    const changed = new Set<HTMLTableRowElement>()
    const tabIndexChanges = new Map<HTMLElement, MutationRecord[]>()
    for (const record of records) {
      const row = rowOf(record.target)
      if (row == null || (record.target === row && record.attributeName === 'tabindex'))
        continue
      changed.add(row)
      if (record.attributeName === 'tabindex') {
        const target = record.target as HTMLElement
        const changes = tabIndexChanges.get(target) ?? []
        changes.push(record)
        tabIndexChanges.set(target, changes)
      }
    }
    for (const [element, changes] of tabIndexChanges)
      noteOwnValue(element, changes)
    // 先释放离开旧行的控件，再让新行记录它当前的原始 tabindex。
    for (const row of changed)
      releaseDepartedControls(row)
    for (const row of changed)
      manageControls(row, false)
  }

  function flushRecords(): void {
    if (observer == null)
      return
    const records = observer.takeRecords()
    if (records.length > 0)
      handleRecords(records)
  }

  function observe(body: Element | null): void {
    if (body === observedBody)
      return
    flushRecords()
    observer?.disconnect()
    observer = null
    observedBody = body
    observedShadowRoots = new WeakSet()
    ownWrites = new WeakMap()
    if (body == null || typeof MutationObserver === 'undefined')
      return
    observer = new MutationObserver(handleRecords)
    observer.observe(body, GRID_OBSERVED_MUTATIONS)
  }

  function setStop(row: HTMLTableRowElement, order = rowOrder()): void {
    for (const other of order) {
      if (other !== row && other.getAttribute('tabindex') !== '-1')
        other.setAttribute('tabindex', '-1')
    }
    if (row.getAttribute('tabindex') !== '0')
      row.setAttribute('tabindex', '0')
    stopKey = rows.get(row)?.key
    stopPosition = Math.max(0, order.indexOf(row))
  }

  function finishDetaching(): void {
    if (detaching.size === 0)
      return
    flushRecords()
    for (const [row, { note, position }] of detaching) {
      const record = rows.get(row)
      if (record == null)
        continue
      if (note != null)
        pendingRepair = { note, position }
      if (record.key === stopKey)
        stopPosition = position
      restoreControls(record)
      rows.delete(row)
      if (keyToRow.get(record.key) === row) {
        keyToRow.delete(record.key)
        rowRefs.delete(record.key)
      }
    }
    detaching.clear()
    if (rows.size === 0)
      observe(null)
  }

  function sync(): void {
    isSyncQueued = false
    finishDetaching()
    const order = rowOrder()
    const repair = pendingRepair
    pendingRepair = null
    if (order.length === 0) {
      if (repair != null)
        moveFocusLeftBehind(repair.note, viewport)
      return
    }
    const keyed = stopKey === undefined ? undefined : order.find(row => rows.get(row)?.key === stopKey)
    const stop = keyed ?? order[Math.min(stopPosition, order.length - 1)] ?? order[0]!
    setStop(stop, order)
    if (repair != null) {
      const target = order[Math.min(repair.position, order.length - 1)] ?? stop
      if (moveFocusLeftBehind(repair.note, target))
        setStop(target, order)
    }
  }

  function flush(): void {
    if (isSyncQueued)
      sync()
  }

  function queueSync(): void {
    if (!isSyncQueued) {
      isSyncQueued = true
      queueMicrotask(flush)
    }
  }

  function attachRow(row: HTMLTableRowElement, key: RowKey): void {
    const kept = rows.get(row)
    if (kept != null && detaching.delete(row)) {
      kept.key = key
      keyToRow.set(key, row)
      return
    }
    trackInteractionModality(row.ownerDocument)
    rows.set(row, { key, controls: new Map() })
    keyToRow.set(key, row)
    observe(row.parentElement)
    manageControls(row)
    queueSync()
  }

  function detachRow(row: HTMLTableRowElement): void {
    if (!rows.has(row) || detaching.has(row))
      return
    detaching.set(row, {
      note: noteRowFocusWithin(row),
      position: Math.max(0, rowOrder().indexOf(row)),
    })
    queueSync()
  }

  function rowRef(key: RowKey): (element: HTMLTableRowElement | null) => void {
    let ref = rowRefs.get(key)
    if (ref == null) {
      ref = (element) => {
        const previous = keyToRow.get(key)
        if (element == null) {
          if (previous != null)
            detachRow(previous)
          return
        }
        if (previous === element) {
          if (detaching.delete(element))
            return
          if (rows.has(element))
            return
        }
        if (previous != null)
          detachRow(previous)
        attachRow(element, key)
      }
      rowRefs.set(key, ref)
    }
    return ref
  }

  function focusRow(row: HTMLTableRowElement, order: HTMLTableRowElement[]): void {
    setStop(row, order)
    row.focus()
  }

  const keyContext = {
    rowOrder,
    controlsOf: (row: HTMLTableRowElement) => rows.get(row)?.controls,
    focusRow,
  }

  function handleKeyDown(event: KeyboardEvent): void {
    const row = event.currentTarget
    const target = event.composedPath?.()[0] ?? event.target
    if (
      !(row instanceof HTMLTableRowElement)
      || event.defaultPrevented
      || event.altKey
      || event.metaKey
      || !rows.has(row)
      || !(target instanceof Element)
      || !containsAlongFlatTree(row, target)
    ) {
      return
    }
    const isRtl = isRtlElement(row.closest('table') ?? row)
    const inlineEnd = isRtl ? 'ArrowLeft' : 'ArrowRight'
    const inlineStart = isRtl ? 'ArrowRight' : 'ArrowLeft'
    const isHandled = target === row
      ? handleGridRowKey(event, row, inlineEnd, keyContext)
      : handleGridControlKey(event, row, target as HTMLElement, inlineEnd, inlineStart, keyContext)
    if (isHandled)
      event.preventDefault()
  }

  function handleFocus(event: FocusEvent): void {
    const row = event.currentTarget
    if (!(row instanceof HTMLTableRowElement) || !rows.has(row))
      return
    if (row.getAttribute('tabindex') !== '0')
      setStop(row)
  }

  function dispose(): void {
    flushRecords()
    for (const record of rows.values())
      restoreControls(record)
    rows.clear()
    keyToRow.clear()
    rowRefs.clear()
    detaching.clear()
    observe(null)
  }

  return {
    rowRef,
    handleKeyDown,
    handleFocus,
    bindViewport: (element) => {
      viewport = element
    },
    flush,
    dispose,
    tableAttrs: () => ({ role: 'grid' }),
  }
}
