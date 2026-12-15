/**
 * @file useTablePrefetch.ts
 * @input 应用自己的预取回调和 Table 插件协议
 * @output useTablePrefetch：用户表现出要打开某一行（或某一格）的意图时报告给应用的 Table 插件
 * @position lab 的 Table 插件。只在表格的滚动区上监听，不带任何网络、路由或缓存代码
 */

import type { TablePlugin } from '@astryx-vue/core'
import type { MaybeRefOrGetter } from 'vue'
import type { PrefetchRow, PrefetchTarget, TablePrefetchRequest, TablePrefetchTrigger } from './prefetchTarget'
import { onScopeDispose, toValue, watch } from 'vue'
import { elementAtPoint, prefersReducedData, resolvePrefetchTarget } from './prefetchTarget'

export interface UseTablePrefetchOptions<T> {
  /**
   * 用户表现出要打开某一行（`scope` 是 `'cell'` 时是某一格）时调用，在这里开始应用自己的预取。
   * 返回预取的 promise：它被拒绝或回调抛错时不报错，下一次意图会再报告这一行。调用的总是最新的函数。
   */
  onPrefetch: (request: TablePrefetchRequest<T>) => unknown
  /**
   * `'row'` 一行的任何一格都算这一行，只报告一次；`'cell'` 每一格单独报告，带上列 key。
   * @default 'row'
   */
  scope?: 'row' | 'cell'
  /**
   * 鼠标、触控笔的指针或键盘焦点在一行上停多少毫秒才报告。按下立即报告。
   * @default 150
   */
  delay?: number
  /** 是否报告。设成 `false` 时取消正在等的报告。 @default true */
  isEnabled?: boolean
}

interface Wait {
  readonly id: string
  readonly row: Element
  readonly timer: ReturnType<typeof setTimeout>
}

type WaitKind = 'hover' | 'focus'

const DEFAULT_DELAY = 150

function isHoverPointer(pointerType: string): boolean {
  return pointerType === 'mouse' || pointerType === 'pen'
}

/**
 * 用户表现出要打开某一行的意图时报告，让应用提前取这一行的详情。鼠标、触控笔的指针停在一行上，
 * 或键盘焦点停在一行里，`delay` 之后报告，提前离开就取消。主键按下立即报告；触屏在抬起时、
 * 手指还在落下的那一行（`scope: 'cell'` 时是那一格）上才报告，变成滚动的触摸不报告。用户要求省流量时
 * 只有按下才报告。每条数据只报告一次（按格子时每格一次），直到它的预取失败。只报告平铺数据的行：
 * 分组、树这类插件改了行结构时一行都不报告。插件只在表格的滚动区上监听，排在行、格子自己的处理器之后：
 * 那些处理器阻止了默认行为就不报告，但离开照样取消。不改标记、焦点和激活方式。
 */
export function useTablePrefetch<T extends Record<string, unknown>>(
  options: MaybeRefOrGetter<UseTablePrefetchOptions<T>>,
): TablePlugin<T> {
  const current = (): Required<UseTablePrefetchOptions<T>> => {
    const value = toValue(options)
    return {
      onPrefetch: value.onPrefetch,
      scope: value.scope ?? 'row',
      delay: value.delay ?? DEFAULT_DELAY,
      isEnabled: value.isEnabled ?? true,
    }
  }
  const rows = new WeakMap<Element, PrefetchRow<T>>()
  // 以数据对象为键：Table 用新的对象渲染这一行时会再报告；丢掉的数据随之释放。
  // 换 scope 不清空，所以报告过的数据在 scope 换回来时不再报告。
  const reported = new WeakMap<T, Set<string>>()
  const waits: Record<WaitKind, Wait | null> = { hover: null, focus: null }
  // 每个指针各记一次按住的触摸，第二根手指不打断第一根的轻点。
  const taps = new Map<number, string>()

  const isReported = (target: PrefetchTarget<T>): boolean => reported.get(target.item)?.has(target.unit) === true

  function cancel(kind: WaitKind): void {
    const wait = waits[kind]
    if (wait != null) {
      clearTimeout(wait.timer)
      waits[kind] = null
    }
  }

  function cancelAll(): void {
    cancel('hover')
    cancel('focus')
    taps.clear()
  }

  function report(target: PrefetchTarget<T>, trigger: TablePrefetchTrigger): void {
    const { onPrefetch, isEnabled } = current()
    if (!isEnabled || isReported(target))
      return
    const units = reported.get(target.item) ?? new Set<string>()
    units.add(target.unit)
    reported.set(target.item, units)
    const release = (): void => {
      units.delete(target.unit)
    }
    try {
      const result = onPrefetch({ ...target.request, trigger })
      if (result != null && typeof (result as PromiseLike<unknown>).then === 'function')
        (result as PromiseLike<unknown>).then(undefined, release)
    }
    catch {
      release()
    }
  }

  function wait(kind: WaitKind, target: PrefetchTarget<T> | null, root: Element): void {
    if (target != null && waits[kind]?.id === target.id)
      return
    cancel(kind)
    const { isEnabled, delay } = current()
    if (target == null || !isEnabled || isReported(target) || prefersReducedData(root))
      return
    waits[kind] = {
      id: target.id,
      row: target.row,
      timer: setTimeout(() => {
        waits[kind] = null
        // 等的这一行已经离开表格时不报告。
        if (rows.has(target.row))
          report(target, kind)
      }, delay),
    }
  }

  function leave(kind: WaitKind, next: EventTarget | null, root: Element): void {
    const pending = waits[kind]
    if (pending != null && resolve(next, root)?.id !== pending.id)
      cancel(kind)
  }

  function press(target: PrefetchTarget<T>): void {
    if (waits.hover?.id === target.id)
      cancel('hover')
    report(target, 'press')
  }

  function resolve(node: EventTarget | null, root: Element): PrefetchTarget<T> | null {
    return resolvePrefetchTarget(node, root, rows, current().scope)
  }

  /**
   * 行卸下时 Vue 用 null 调它当前的 ref 回调；行重新渲染换了新的回调时不会。
   * 所以行离开表格就取消在等它的报告。
   */
  function release(row: Element): void {
    rows.delete(row)
    for (const kind of ['hover', 'focus'] as const) {
      if (waits[kind]?.row === row)
        cancel(kind)
    }
  }

  function bindListeners(root: HTMLElement): () => void {
    // 行、格子自己的处理器阻止了默认行为时，开始等待和按下都不算；离开、取消照样生效。
    const listeners: Partial<{ [K in keyof HTMLElementEventMap]: (event: HTMLElementEventMap[K]) => void }> = {
      pointerover(event) {
        if (!event.defaultPrevented && isHoverPointer(event.pointerType))
          wait('hover', resolve(event.target, root), root)
      },
      pointerout(event) {
        leave('hover', event.relatedTarget, root)
      },
      focusin(event) {
        if (!event.defaultPrevented)
          wait('focus', resolve(event.target, root), root)
      },
      focusout(event) {
        leave('focus', event.relatedTarget, root)
      },
      pointerdown(event) {
        if (event.defaultPrevented || event.button !== 0)
          return
        const target = resolve(event.target, root)
        if (target == null)
          taps.delete(event.pointerId)
        // 触摸还可能变成滚动（以 pointercancel 结束）。只有在落下的那一行（或那一格）上抬起才算轻点。
        else if (event.pointerType === 'touch')
          taps.set(event.pointerId, target.id)
        else
          press(target)
      },
      pointerup(event) {
        const start = taps.get(event.pointerId)
        if (start == null)
          return
        taps.delete(event.pointerId)
        if (event.defaultPrevented)
          return
        // 触摸一直被它落下的元素捕获，事件目标不跟着手指走，所以按抬起的位置找手指下面的行。
        const under = elementAtPoint(root, event.clientX, event.clientY)
        const target = resolve(under === undefined ? event.target : under, root)
        if (target?.id === start)
          press(target)
      },
      pointercancel(event) {
        taps.delete(event.pointerId)
      },
    }
    const entries = Object.entries(listeners) as Array<[string, EventListener]>
    for (const [type, listener] of entries)
      root.addEventListener(type, listener)
    return () => {
      for (const [type, listener] of entries)
        root.removeEventListener(type, listener)
      cancelAll()
    }
  }

  let unbind: (() => void) | null = null
  // 换 scope 或停用时，正在等的报告作废。
  watch([() => current().scope, () => current().isEnabled], cancelAll)
  onScopeDispose(() => {
    unbind?.()
    unbind = null
    cancelAll()
  })

  return {
    rowModel: 'flat',
    bindScrollRoot(element) {
      unbind?.()
      unbind = element == null ? null : bindListeners(element)
    },
    rowPatch(item, _index, _columnCount, context) {
      // 别的行结构下，表格分不清数据行和插件加的行，所以一行都不报告。
      if (!current().isEnabled || context.kind !== 'product')
        return null
      const entry: PrefetchRow<T> = { item, rowKey: context.key }
      let node: HTMLTableRowElement | null = null
      return {
        ref(element) {
          if (element != null) {
            node = element
            rows.set(element, entry)
          }
          else if (node != null) {
            release(node)
            node = null
          }
        },
      }
    },
  }
}
