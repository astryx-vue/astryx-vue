/**
 * @file createReorderable.ts
 * @input The app's `onReorder` and, optionally, which items move
 * @output `createReorderable`: an object a List takes as `reorderable`. It
 *   carries the reorder's machinery (List/reorder/listReorderEngine.ts), so
 *   a List without one loads none of it
 * @position Public factory, re-exported by composables/createReorderable.ts
 */
import type { ListReorderOptions, ReorderableInternals } from '../List/reorder/reorderTypes.js'
import type { ReorderableAttachOptions } from './attachReorderable.js'
import { listReorderEngine } from '../List/reorder/listReorderEngine.js'
import { REORDER_ENGINE } from '../List/reorder/reorderTypes.js'
import { attachReorderable, startAttachedReorderable } from './attachReorderable.js'

/** One committed move: the item's key and where it goes. */
export interface ReorderMove<TKey extends string | number = string | number, TTo = number> {
  /** The moved item's key (ListItem `itemKey`). */
  readonly key: TKey
  /** The item's index after the move. */
  readonly to: TTo
}

/** Where each item's reorder handle sits and when it shows. */
export interface ReorderHandleOptions {
  /**
   * The edge of each item that the handle sits at: `'end'`, after the item's
   * content, or `'start'`, before it.
   * @default 'end'
   */
  readonly placement?: 'start' | 'end'
  /**
   * How the handle reveals itself. `'always'`: it takes its own place in its
   * item, and its grip always shows. `'adaptive'`: where the primary pointer
   * is fine, it shows while its item is hovered or holds the focus; where it
   * is coarse, it always shows. Where it shows only on hover or focus, it
   * takes no space: it hangs outside the item's content, so the content keeps
   * its place, and the collection takes that room from its container's
   * padding. Without it, the collection decides: List and TransferList use
   * `'always'`, and ListInput uses `'adaptive'`.
   */
  readonly revealBehavior?: 'always' | 'adaptive'
}

export interface ReorderableOptions<TKey extends string | number = string | number, TTo = number> {
  /**
   * Called once per committed move. Apply it by rendering the items in their
   * new order. An order the app keeps springs the rows back.
   */
  onReorder: (move: ReorderMove<TKey, TTo>) => void
  /**
   * Whether the item with `key` moves. One that does not keeps its place and
   * shows no handle. Fixed items at either end bound the drop range; every
   * item moves without it.
   */
  isReorderable?: (key: TKey) => boolean
  /**
   * Where each item's handle sits and when it shows. Without it, the handle
   * ends each item, and the collection decides when it shows.
   */
  handle?: ReorderHandleOptions
}

declare const reorderableBrand: unique symbol

/** What `createReorderable` makes: pass it to a List's `reorderable`. */
export interface Reorderable<TKey extends string | number = string | number, TTo = number> {
  readonly [reorderableBrand]: { readonly key: TKey, readonly to: TTo }
  /**
   * Starts reorder mode for the item with `key`, from the app's own UI (a
   * menu's "Move" item, say). Its handle takes focus, and the arrow keys
   * move it. It runs in the collection the object is mounted on, or the one
   * mounted last if several.
   */
  // 方法写法让 `Reorderable<string>` 也能交给只认 `Reorderable` 的 List。
  // eslint-disable-next-line ts/method-signature-style
  start(key: TKey): void
  /**
   * Makes plain elements inside `container` reorderable by keyboard without
   * a collection component. `items()` returns each item's `{ key, element, handle }`
   * in order and is re-read after each move. A move commits when `items()`
   * reports the moved key at its new index by the end of the task that ran
   * `onReorder`; otherwise it is refused and announced.
   */
  // eslint-disable-next-line ts/method-signature-style
  attach(
    container: HTMLElement,
    options: {
      items: () => ReadonlyArray<{
        readonly key: TKey
        readonly element: HTMLElement
        readonly handle: HTMLElement
      }>
    },
  ): {
    detach: () => void
  }
}

/**
 * Makes a collection's items reorderable: by dragging a row's handle, and by
 * the keyboard in reorder mode. Create it once per collection (in `setup`)
 * and pass it to the List's `reorderable`.
 *
 * @example
 * ```ts
 * const reorderable = createReorderable<string>({
 *   onReorder: ({ key, to }) => {
 *     const next = items.value.filter(item => item.id !== key)
 *     next.splice(to, 0, items.value.find(item => item.id === key)!)
 *     items.value = next
 *   },
 * })
 * ```
 */
export function createReorderable<TKey extends string | number = string | number, TTo = number>(
  options: ReorderableOptions<TKey, TTo>,
): Reorderable<TKey, TTo> {
  const internals: ReorderableInternals & {
    attach: (container: HTMLElement, attachOptions: ReorderableAttachOptions) => { detach: () => void }
  } = {
    options: options as unknown as ListReorderOptions,
    [REORDER_ENGINE]: listReorderEngine,
    start: (key) => {
      if (!startAttachedReorderable(internals.options, key))
        listReorderEngine.start(internals.options, key)
    },
    attach: (container, attachOptions) => attachReorderable(internals.options, container, attachOptions),
  }
  return internals as unknown as Reorderable<TKey, TTo>
}
