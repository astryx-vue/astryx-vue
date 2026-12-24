/**
 * @file attachReorderable.ts
 * @input A reorderable object's options, a plain container element, and an
 *   `items()` reader returning `{ key, element, handle }` in order
 * @output `attachReorderable` (wires keyboard reorder mode on plain elements
 *   and returns `{ detach }`), plus `startAttachedReorderable` for
 *   `createReorderable().start(key)`
 * @position Internal implementation for reorderable/createReorderable.ts
 */
import type { ListReorderOptions, ReorderKey } from '../List/reorder/reorderTypes.js'
import type { SavedHandleAttrs } from './attachReorderableDom.js'
import { writeAnnouncement } from '../composables/internal/announceChannel.js'
import { devWarn } from '../composables/useDevWarning.js'
import {
  appendDescribedBy,
  createInstructions,
  isHandleDisabled,
  isInShadowRoot,
  isInteractiveDescendant,
  messagesFor,
  needsButtonRole,
  nextHintId,
  readItemName,
  restoreHandleAttrs,
  saveHandleAttrs,
  takesTyping,
} from './attachReorderableDom.js'

export interface ReorderableAttachItem {
  readonly key: ReorderKey
  readonly element: HTMLElement
  readonly handle: HTMLElement
}

export interface ReorderableAttachOptions {
  readonly items: () => ReadonlyArray<ReorderableAttachItem>
}

interface WiredHandle {
  key: ReorderKey
  element: HTMLElement
  handle: HTMLElement
  saved: SavedHandleAttrs
  lastWrittenLabel: string | null
  onKeyDown: (event: KeyboardEvent) => void
  onFocusOut: (event: FocusEvent) => void
}

interface AttachedSession {
  readonly container: HTMLElement
  readonly startByKey: (key: ReorderKey) => boolean
  readonly detach: () => void
}

const attachedByOptions = new WeakMap<ListReorderOptions, AttachedSession[]>()
const attachedContainers = new WeakSet<HTMLElement>()

function recordSession(options: ListReorderOptions, session: AttachedSession): () => void {
  const list = attachedByOptions.get(options) ?? []
  attachedByOptions.set(options, [...list, session])
  return () => {
    const rest = (attachedByOptions.get(options) ?? []).filter(entry => entry !== session)
    if (rest.length > 0)
      attachedByOptions.set(options, rest)
    else
      attachedByOptions.delete(options)
  }
}

export function startAttachedReorderable(options: ListReorderOptions, key: ReorderKey): boolean {
  const sessions = attachedByOptions.get(options)
  const session = sessions?.at(-1)
  return session != null ? session.startByKey(key) : false
}

function canWireItem(
  item: ReorderableAttachItem,
  container: HTMLElement,
  options: ListReorderOptions,
): boolean {
  if (item.key == null || options.isReorderable?.(item.key) === false)
    return false
  if (!container.contains(item.element) || !item.element.contains(item.handle))
    return false
  if (isHandleDisabled(item.handle) || takesTyping(item.handle))
    return false
  return true
}

function placeAnnouncement(
  container: HTMLElement,
  label: string,
  index: number,
  items: ReadonlyArray<ReorderableAttachItem>,
): string {
  const messages = messagesFor(container)
  const position = index + 1
  const total = items.length
  const nameAt = (at: number): string => {
    const entry = items[at]
    if (entry == null)
      return ''
    return readItemName(entry.element, entry.handle, null, messages.reorderItemAt(at + 1))
  }
  if (index <= 0)
    return messages.reorderPlaceTop(label, position, total, nameAt(1))
  if (index >= total - 1)
    return messages.reorderPlaceEnd(label, position, total, nameAt(index - 1))
  return messages.reorderPlace(label, position, total, nameAt(index - 1), nameAt(index + 1))
}

export function attachReorderable(
  options: ListReorderOptions,
  container: HTMLElement,
  attachOptions: ReorderableAttachOptions,
): { detach: () => void } {
  const doc = container.ownerDocument
  if (container === doc.body) {
    devWarn('createReorderable', '`attach` does not support document.body as the container.')
    return { detach: () => {} }
  }
  if (attachedContainers.has(container)) {
    devWarn('createReorderable', '`attach` was called on a container that is already attached.')
    return { detach: () => {} }
  }

  let isDetached = false
  let activeKey: ReorderKey | null = null
  let isMoving = false
  let settleTimer: ReturnType<typeof setTimeout> | null = null
  let warnedShadow = false
  const wired = new Map<HTMLElement, WiredHandle>()
  const hintId = nextHintId()
  let instructions: HTMLElement | null = null

  const clearSettle = (): void => {
    if (settleTimer != null) {
      clearTimeout(settleTimer)
      settleTimer = null
    }
  }

  const announce = (message: string): void => {
    writeAnnouncement(message, 'polite', { within: container })
  }

  const unwireHandle = (handle: HTMLElement): void => {
    const entry = wired.get(handle)
    if (entry == null)
      return
    handle.removeEventListener('keydown', entry.onKeyDown)
    handle.removeEventListener('focusout', entry.onFocusOut)
    restoreHandleAttrs(handle, entry.saved)
    wired.delete(handle)
  }

  const unwireAll = (): void => {
    for (const handle of [...wired.keys()])
      unwireHandle(handle)
  }

  const endMode = (shouldAnnounce: boolean): void => {
    if (activeKey == null)
      return
    const key = activeKey
    activeKey = null
    const items = attachOptions.items()
    const index = items.findIndex(item => item.key === key)
    if (index >= 0) {
      const item = items[index]
      const entry = wired.get(item.handle)
      item.handle.removeAttribute('data-astryx-reorder-mode')
      if (shouldAnnounce) {
        const messages = messagesFor(container)
        const label = readItemName(
          item.element,
          item.handle,
          entry != null && item.element === item.handle ? entry.saved : null,
          messages.reorderItemAt(index + 1),
        )
        announce(messages.reorderModeDone(label, index + 1, items.length))
      }
    }
    for (const entry of wired.values())
      entry.handle.removeAttribute('data-astryx-reorder-mode')
  }

  const applyHandleLabel = (
    entry: WiredHandle,
    item: ReorderableAttachItem,
    position: number,
  ): void => {
    const isSelf = item.element === item.handle
    // Track app-driven aria-label changes on self-handles before rewriting.
    const currentLabel = item.handle.getAttribute('aria-label')
    if (isSelf && currentLabel !== entry.lastWrittenLabel)
      entry.saved.set('aria-label', currentLabel)

    const messages = messagesFor(container)
    const fallback = messages.reorderItemAt(position)
    const itemName = readItemName(item.element, item.handle, isSelf ? entry.saved : null, fallback)
    const nextLabel = itemName === fallback ? messages.reorderHandleAt(position) : messages.reorderHandle(itemName)
    entry.lastWrittenLabel = nextLabel
    item.handle.setAttribute('aria-label', nextLabel)
    item.handle.removeAttribute('aria-labelledby')
  }

  const ensureInstructions = (): void => {
    if (instructions != null && instructions.isConnected)
      return
    if (!container.isConnected)
      return
    instructions = createInstructions(container, hintId, messagesFor(container).reorderHintKeyboard)
  }

  const sync = (): ReadonlyArray<ReorderableAttachItem> => {
    if (isDetached)
      return []
    if (isInShadowRoot(container)) {
      if (!warnedShadow) {
        warnedShadow = true
        devWarn('createReorderable', '`attach` does not support containers inside a shadow root.')
      }
      unwireAll()
      return []
    }
    ensureInstructions()
    const items = attachOptions.items()
    const nextHandles = new Set<HTMLElement>()
    for (let index = 0; index < items.length; index += 1) {
      const item = items[index]
      if (!canWireItem(item, container, options))
        continue
      nextHandles.add(item.handle)
      let entry = wired.get(item.handle)
      if (entry == null) {
        const saved = saveHandleAttrs(item.handle)
        const handle = item.handle
        const onKeyDown = (event: KeyboardEvent): void => handleKeyDown(handle, event)
        const onFocusOut = (event: FocusEvent): void => {
          if (isMoving || activeKey !== entry?.key)
            return
          const next = event.relatedTarget
          if (next instanceof Node && handle.contains(next))
            return
          endMode(false)
        }
        entry = { key: item.key, element: item.element, handle, saved, lastWrittenLabel: null, onKeyDown, onFocusOut }
        wired.set(handle, entry)
        if (!saved.get('tabindex'))
          handle.setAttribute('tabindex', '0')
        if (needsButtonRole(handle) && !saved.get('role'))
          handle.setAttribute('role', 'button')
        handle.setAttribute('data-astryx-list-reorder', '')
        handle.setAttribute('aria-describedby', appendDescribedBy(saved.get('aria-describedby') ?? null, hintId))
        handle.addEventListener('keydown', onKeyDown)
        handle.addEventListener('focusout', onFocusOut)
      }
      else {
        entry.key = item.key
        entry.element = item.element
      }
      applyHandleLabel(entry, item, index + 1)
      if (activeKey === item.key)
        item.handle.setAttribute('data-astryx-reorder-mode', 'true')
      else
        item.handle.removeAttribute('data-astryx-reorder-mode')
    }
    for (const handle of [...wired.keys()]) {
      if (!nextHandles.has(handle))
        unwireHandle(handle)
    }
    return items
  }

  const labelFor = (
    items: ReadonlyArray<ReorderableAttachItem>,
    index: number,
  ): string => {
    const item = items[index]
    const messages = messagesFor(container)
    if (item == null)
      return messages.reorderItemAt(index + 1)
    const entry = wired.get(item.handle)
    return readItemName(
      item.element,
      item.handle,
      entry != null && item.element === item.handle ? entry.saved : null,
      messages.reorderItemAt(index + 1),
    )
  }

  const enterMode = (key: ReorderKey): boolean => {
    const items = sync()
    const item = items.find(candidate => candidate.key === key)
    if (item == null || !wired.has(item.handle))
      return false
    if (activeKey != null && activeKey !== key)
      endMode(false)
    activeKey = key
    item.handle.setAttribute('data-astryx-reorder-mode', 'true')
    item.handle.focus()
    return true
  }

  const moveBy = (key: ReorderKey, delta: -1 | 1): void => {
    const before = sync()
    const from = before.findIndex(item => item.key === key)
    if (from < 0)
      return
    let target = from + delta
    while (target >= 0 && target < before.length && options.isReorderable?.(before[target].key) === false)
      target += delta
    if (target < 0 || target >= before.length) {
      const blocker = before[from + delta]
      if (blocker != null && options.isReorderable?.(blocker.key) === false)
        announce(messagesFor(container).reorderRefused(labelFor(before, from + delta)))
      return
    }
    const label = labelFor(before, from)
    clearSettle()
    isMoving = true
    options.onReorder({ key, to: target })
    const finish = (committed: boolean, current: ReadonlyArray<ReorderableAttachItem>): void => {
      isMoving = false
      if (isDetached)
        return
      const synced = current.length > 0 ? sync() : current
      const at = synced.findIndex(item => item.key === key)
      if (committed && at >= 0) {
        synced[at].handle.focus()
        announce(placeAnnouncement(container, labelFor(synced, at), at, synced))
      }
      else {
        announce(messagesFor(container).reorderNotMoved(label))
      }
    }
    const immediate = attachOptions.items()
    if (immediate.findIndex(item => item.key === key) === target) {
      finish(true, immediate)
      return
    }
    settleTimer = setTimeout(() => {
      settleTimer = null
      if (isDetached)
        return
      const later = attachOptions.items()
      finish(later.findIndex(item => item.key === key) === target, later)
    }, 0)
  }

  function handleKeyDown(handle: HTMLElement, event: KeyboardEvent): void {
    if (isDetached || isInShadowRoot(container))
      return
    const entry = wired.get(handle)
    if (entry == null)
      return
    if (event.target !== handle && isInteractiveDescendant(handle, event.target))
      return
    const { key } = event
    if (key === ' ' || key === 'Enter') {
      if (event.repeat) {
        event.preventDefault()
        return
      }
      event.preventDefault()
      if (activeKey === entry.key)
        endMode(true)
      else
        enterMode(entry.key)
      return
    }
    if (activeKey !== entry.key)
      return
    if (key === 'ArrowUp') {
      event.preventDefault()
      moveBy(entry.key, -1)
    }
    else if (key === 'ArrowDown') {
      event.preventDefault()
      moveBy(entry.key, 1)
    }
    else if (key === 'Escape') {
      event.preventDefault()
      endMode(true)
    }
  }

  const onContainerPointerDown = (event: PointerEvent): void => {
    const target = event.target
    if (target instanceof Element && !takesTyping(target))
      sync()
  }

  const onContainerKeyDown = (event: KeyboardEvent): void => {
    const target = event.target
    if (target instanceof Element && takesTyping(target))
      return
    sync()
  }

  container.addEventListener('pointerdown', onContainerPointerDown, true)
  container.addEventListener('keydown', onContainerKeyDown, true)
  attachedContainers.add(container)
  sync()

  let unrecord = (): void => {}
  const detach = (): void => {
    if (isDetached)
      return
    isDetached = true
    clearSettle()
    endMode(false)
    container.removeEventListener('pointerdown', onContainerPointerDown, true)
    container.removeEventListener('keydown', onContainerKeyDown, true)
    unwireAll()
    instructions?.remove()
    instructions = null
    attachedContainers.delete(container)
    unrecord()
  }

  unrecord = recordSession(options, { container, startByKey: enterMode, detach })
  return { detach }
}
