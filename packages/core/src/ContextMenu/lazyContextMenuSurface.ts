import type { Component } from 'vue'
import { ref, shallowRef } from 'vue'
import { devWarn } from '../composables/useDevWarning.js'
import { realmValue, sharedKey } from '../utils/sharedRealm.js'

type SurfaceLoader = () => Promise<{ default: Component }>

const defaultLoader: SurfaceLoader = () => import('./ContextMenuSurface.vue')
let loader: SurfaceLoader = defaultLoader
let pendingLoad: Promise<boolean> | null = null
let warnedFailure = false

/** 已加载的 ContextMenuSurface 组件；未加载前为 null。 */
export const loadedContextMenuSurface = shallowRef<Component | null>(null)

/** 最近一次加载是否失败（全局共享，失败后所有触发器放行浏览器原生菜单并重试）。 */
export const contextMenuSurfaceLoadFailed = ref(false)

/**
 * 页面级共享的挂起打开请求：模块到达前多个触发器先后请求打开时，
 * 只保留最新一个，到达后只打开它。
 */
const heldOpen = realmValue(
  sharedKey('context-menu/held-open', 1),
  () => ({ request: null as object | null }),
  value => typeof value === 'object' && value != null && 'request' in value,
)

/** 登记加载失败后的一条开发期警告（仅输出一次）。 */
function warnLoadFailure(): void {
  if (warnedFailure)
    return
  warnedFailure = true
  devWarn(
    'ContextMenu',
    'The menu did not load. Each right-click or long press shows the browser menu and asks for the menu again.',
  )
}

function setLoadedSurface(component: Component | null): void {
  loadedContextMenuSurface.value = component
}

/**
 * 加载 ContextMenuSurface 模块并更新全局失败状态；并发调用共享同一次 Promise。
 * 返回模块是否可用。
 */
export async function loadContextMenuSurface(): Promise<boolean> {
  if (loadedContextMenuSurface.value != null)
    return true
  if (pendingLoad != null)
    return pendingLoad

  pendingLoad = (async () => {
    try {
      const mod = await loader()
      setLoadedSurface(mod.default)
      contextMenuSurfaceLoadFailed.value = false
      return true
    }
    catch {
      contextMenuSurfaceLoadFailed.value = true
      warnLoadFailure()
      return false
    }
    finally {
      pendingLoad = null
    }
  })()

  return pendingLoad
}

/** 记录当前页面最新的挂起打开请求。 */
export function holdContextMenuOpen(request: object): void {
  heldOpen.request = request
}

/** 立即打开的菜单取代之前挂起的请求。 */
export function dropHeldContextMenuOpen(): void {
  heldOpen.request = null
}

/** 若 `request` 仍是最新挂起请求则取走并返回 true，否则返回 false。 */
export function takeHeldContextMenuOpen(request: object): boolean {
  if (heldOpen.request !== request)
    return false
  heldOpen.request = null
  return true
}

/** 仅供单元测试替换或重置懒加载状态。 */
export function _setContextMenuSurfaceLoaderForTest(next?: SurfaceLoader): void {
  loader = next ?? defaultLoader
  pendingLoad = null
  warnedFailure = false
  loadedContextMenuSurface.value = null
  contextMenuSurfaceLoadFailed.value = false
  heldOpen.request = null
}
