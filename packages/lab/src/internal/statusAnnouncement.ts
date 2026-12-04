/**
 * @file statusAnnouncement.ts
 * @input 要念的文字（getter）和紧迫度
 * @output useStatusAnnouncement：每次出现、每次换文字念一次
 * @position lab 内部，Table 数据源的加载和失败提示用。不从 lab 入口导出。
 *   和文字一起出生的 live region 不一定会被读屏念到，所以看得见的元素不挂 live 角色，
 *   由共用的播报通道念一次。
 */

import type { AnnouncePoliteness } from '@astryx-vue/core'
import { useAnnounce } from '@astryx-vue/core'
import { watch } from 'vue'

/**
 * `message` 第一次出现时念一次，之后换了文字再念一次。重新渲染不会重复念；
 * 文字消失后再出现算新的一次。
 */
export function useStatusAnnouncement(
  message: () => string | null,
  politeness: () => AnnouncePoliteness,
): void {
  const announce = useAnnounce()
  let announced: string | null = null
  watch(message, (next) => {
    if (next == null || next === '') {
      announced = null
      return
    }
    if (next === announced)
      return
    announced = next
    announce(next, politeness())
  }, { immediate: true, flush: 'post' })
}
