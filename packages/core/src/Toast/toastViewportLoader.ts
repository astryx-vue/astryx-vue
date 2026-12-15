import type { Component } from 'vue'
import { markRaw, shallowRef } from 'vue'
import { devWarn } from '../composables/useDevWarning.js'
import { loadToastCard } from './toastCard.js'

/**
 * 提示视口的按需加载。
 *
 * 视口、卡片和滑动手势单独成块，等第一条提示出现、或页面加载完且浏览器空闲时才下载，
 * 不随页面一起加载。状态放在模块级：页面上所有 `ToastViewport` 共用一次下载。
 *
 * 下载失败不记住：下一条提示、失败后 1 秒和 4 秒的重试、或网络恢复都会再要一次。
 * 用脚本标签加载代码块的打包器会重新下载；按原生模块加载的（Vite、Rolldown），
 * 较老的浏览器在刷新前会一直记着这次失败，较新的浏览器下一次就能重新下载。
 */

interface SurfaceModule { default: Component }

/** 失败后再试之前等的毫秒数，依次使用；用完了就等网络恢复。 */
const RETRY_DELAYS_MS: readonly number[] = [1000, 4000]

// 视口和卡片各自成块，一起下载；两样都到了才算加载好。
async function defaultImport(): Promise<SurfaceModule> {
  const [surface] = await Promise.all([import('./ToastViewportSurface.vue'), loadToastCard()])
  return surface
}

let importSurface: () => Promise<SurfaceModule> = defaultImport

/** 下载好的视口组件；还没下载好时是 `null`。 */
export const toastViewportSurface = shallowRef<Component | null>(null)

/** 为一条提示下载视口失败了，而且之后还没下载成功。 */
export const isToastViewportFailed = shallowRef(false)

let pending: Promise<Component> | null = null
let retryTimer: ReturnType<typeof setTimeout> | null = null
let retryIndex = 0
let isWaitingForOnline = false
let isWarned = false
let isPreloadScheduled = false

function stopRetrying(): void {
  if (retryTimer != null)
    clearTimeout(retryTimer)
  retryTimer = null
  retryIndex = 0
  if (isWaitingForOnline && typeof window !== 'undefined')
    window.removeEventListener('online', onOnline)
  isWaitingForOnline = false
}

function load(): Promise<Component> {
  pending ??= importSurface().then(
    (module) => {
      const surface = markRaw(module.default)
      toastViewportSurface.value = surface
      isToastViewportFailed.value = false
      stopRetrying()
      return surface
    },
    (error: unknown) => {
      pending = null
      throw error
    },
  )
  return pending
}

function onOnline(): void {
  isWaitingForOnline = false
  retryIndex = 0
  requestToastViewport()
}

// 失败后依次等过每段间隔再试一次，间隔用完就等网络恢复。中间来的提示会立刻再试。
function retryLater(): void {
  if (retryTimer != null || isWaitingForOnline)
    return
  const delay = RETRY_DELAYS_MS[retryIndex]
  if (delay != null) {
    retryIndex += 1
    retryTimer = setTimeout(() => {
      retryTimer = null
      requestToastViewport()
    }, delay)
    return
  }
  isWaitingForOnline = true
  window.addEventListener('online', onOnline, { once: true })
}

/** 有提示要显示：下载视口。失败时标记失败、提醒一次，并安排重试。 */
export function requestToastViewport(): void {
  if (toastViewportSurface.value != null || typeof window === 'undefined')
    return
  load().catch(() => {
    isToastViewportFailed.value = true
    if (!isWarned) {
      isWarned = true
      devWarn('ToastViewport', 'The toast viewport did not load. Toasts show as plain text until it loads.')
    }
    retryLater()
  })
}

/**
 * 页面加载完、浏览器空闲时预先下载视口，第一条提示通常就能立刻显示。
 * 预下载失败不出声，第一条提示会再要一次。
 */
export function preloadToastViewportWhenIdle(): void {
  if (isPreloadScheduled || toastViewportSurface.value != null || typeof window === 'undefined')
    return
  isPreloadScheduled = true
  const preload = (): void => {
    load().catch(() => {})
  }
  const whenIdle = (): void => {
    if (typeof window.requestIdleCallback === 'function')
      window.requestIdleCallback(preload, { timeout: 5000 })
    else
      setTimeout(preload, 1)
  }
  if (document.readyState === 'complete')
    whenIdle()
  else
    window.addEventListener('load', whenIdle, { once: true })
}

/** 测试用：换掉下载函数，并忘掉之前的下载，就像刚打开页面。不传参数时恢复真实的下载。 */
export function resetToastViewportLoadForTest(nextImport: () => Promise<SurfaceModule> = defaultImport): void {
  stopRetrying()
  importSurface = nextImport
  pending = null
  isWarned = false
  isPreloadScheduled = false
  toastViewportSurface.value = null
  isToastViewportFailed.value = false
}
