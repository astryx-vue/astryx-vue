import type { SurfaceLoader } from './surfaceLoader.js'
import { onScopeDispose } from 'vue'

export interface DeferredOpenOptions {
  /** 字段外框：在它外面按下就放弃留着的打开。 */
  field: () => HTMLElement | null
  /** 字段现在不可用（禁用或忙碌）。 */
  isLocked: () => boolean
  /** 现在要打开的表面。 */
  loader: () => SurfaceLoader
  /** 表面加载好了，打开它。 */
  open: () => void
}

export interface DeferredOpen {
  /** 开始加载表面，接下来的打开就不用等。 */
  preload: () => void
  /** 表面还没加载好时留着这次打开，加载好再打开。返回表面是否已经加载好。 */
  holdUntilLoaded: () => boolean
  /** 放弃留着的打开。 */
  drop: () => void
  isHeld: () => boolean
}

/**
 * 表面还没加载好时要求的打开先留着，加载好再打开，加载失败就作罢：表面不会没有内容就出现。
 * 留着的时候字段仍是关着的，再按一下还是打开的意图；在字段外按下、焦点移走或按 Escape
 * 都由调用方放弃，之后不会突然在别处弹出来。已经卸载或变成不可用的字段什么都不打开。
 */
export function useDeferredOpen(options: DeferredOpenOptions): DeferredOpen {
  let isHeld = false

  function onOutsidePress(event: PointerEvent): void {
    const field = options.field()
    if (field != null && event.target instanceof Node && !field.contains(event.target))
      drop()
  }

  function drop(): void {
    isHeld = false
    if (typeof document !== 'undefined')
      document.removeEventListener('pointerdown', onOutsidePress, true)
  }

  function holdUntilLoaded(): boolean {
    const loader = options.loader()
    if (loader.isLoaded())
      return true
    if (isHeld)
      return false
    isHeld = true
    document.addEventListener('pointerdown', onOutsidePress, true)
    void loader.load().then((isLoaded) => {
      if (!isHeld)
        return
      drop()
      if (isLoaded && !options.isLocked() && options.field()?.isConnected === true)
        options.open()
    })
    return false
  }

  onScopeDispose(drop)

  return {
    preload: () => void options.loader().load(),
    holdUntilLoaded,
    drop,
    isHeld: () => isHeld,
  }
}
