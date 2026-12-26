import type { ComputedRef } from 'vue'
import { computed, shallowRef, watch } from 'vue'

export type NumberInputChangeAction = (value: number | null) => void | Promise<void>

export interface NumberInputActionOptions {
  value: () => number | null
  changeAction: () => NumberInputChangeAction | undefined
  emitError: (error: unknown, value: number | null) => void
}

/**
 * 封装 NumberInput 的异步 changeAction 与乐观值状态。
 * `undefined` 表示当前没有进行中的乐观值（因为 `null` 是合法的清空值）。
 */
export function useNumberInputAction(options: NumberInputActionOptions): {
  run: (value: number | null) => void
  value: ComputedRef<number | null>
  isPending: ComputedRef<boolean>
} {
  const optimistic = shallowRef<number | null | undefined>(undefined)
  const pendingCount = shallowRef(0)
  let revision = 0

  // 父级显式更新 modelValue 时以新值为准，清除过期的乐观值。
  watch(options.value, () => {
    optimistic.value = undefined
  })

  function run(nextValue: number | null): void {
    const action = options.changeAction()
    if (!action)
      return

    const current = ++revision
    optimistic.value = nextValue
    pendingCount.value += 1

    const finish = (): void => {
      pendingCount.value -= 1
      if (current === revision)
        optimistic.value = undefined
    }

    try {
      const result = action(nextValue)
      if (result == null) {
        finish()
        return
      }
      void Promise.resolve(result).then(finish, (error: unknown) => {
        finish()
        options.emitError(error, nextValue)
      })
    }
    catch (error) {
      finish()
      options.emitError(error, nextValue)
    }
  }

  return {
    run,
    value: computed(() => (optimistic.value !== undefined ? optimistic.value : options.value())),
    isPending: computed(() => pendingCount.value > 0),
  }
}
