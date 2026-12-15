import type { Component } from 'vue'
import { flushPromises } from '@vue/test-utils'
import { loadToastCard } from './toastCard.js'
import { resetToastViewportLoadForTest } from './toastViewportLoader.js'
import Surface from './ToastViewportSurface.vue'

export interface ControlledToastViewportLoad {
  /** 到目前为止要过几次视口。 */
  readonly count: number
  /** 让最近一次下载成功。 */
  succeed: () => Promise<void>
  /** 让最近一次下载失败。 */
  fail: () => Promise<void>
}

/**
 * 测试用：让视口的下载由测试控制。每次下载记一笔，测试决定它成功还是失败。
 */
export function controlToastViewportLoad(): ControlledToastViewportLoad {
  const loads: { resolve: (module: { default: Component }) => void, reject: (error: Error) => void }[] = []
  resetToastViewportLoadForTest(() => new Promise((resolve, reject) => {
    loads.push({ resolve, reject })
  }))

  async function settle(outcome: 'load' | 'fail'): Promise<void> {
    const latest = loads[loads.length - 1]
    if (latest == null)
      throw new Error('no viewport load is pending')
    if (outcome === 'load') {
      await loadToastCard()
      latest.resolve({ default: Surface })
    }
    else {
      latest.reject(new Error('Failed to fetch dynamically imported module'))
    }
    await flushPromises()
  }

  return {
    get count(): number {
      return loads.length
    },
    succeed: () => settle('load'),
    fail: () => settle('fail'),
  }
}

/** 记下共用播报区域念出的每一句，形如 `polite:Saved`。 */
export function recordAnnouncements(): { log: string[], stop: () => void } {
  const log: string[] = []
  const observer = new MutationObserver((mutations) => {
    for (const mutation of mutations) {
      const target = mutation.target instanceof Element ? mutation.target : mutation.target.parentElement
      const region = target?.closest('[data-astryx-live-region]')
      const text = region?.textContent ?? ''
      if (region != null && text !== '')
        log.push(`${region.getAttribute('data-astryx-live-region')}:${text}`)
    }
  })
  observer.observe(document.body, { childList: true, subtree: true, characterData: true })
  return { log, stop: () => observer.disconnect() }
}

/** 等播报区域写字：它要等一帧。 */
export async function flushAnnouncements(): Promise<void> {
  await new Promise(resolve => requestAnimationFrame(resolve))
  await flushPromises()
}
