import type { VNodeChild } from 'vue'
import { readFileSync } from 'node:fs'
import { enableAutoUnmount, flushPromises, mount } from '@vue/test-utils'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { h, nextTick } from 'vue'
import MediaPlayer from './MediaPlayer.vue'
import MediaPlayerElement from './MediaPlayerElement.vue'
import MediaTimeSlider from './MediaTimeSlider.vue'
import { fakePlayback } from './testing/fakeMedia.js'

enableAutoUnmount(afterEach)

/** 标记的气泡按需加载：Popover 不随时间轴一起引入；按钮先画出来，气泡加载好后挂上去。 */
function mountPlayer(children: () => VNodeChild) {
  const wrapper = mount(MediaPlayer, {
    attachTo: document.body,
    props: { label: 'Product tour' },
    slots: { default: () => [h(MediaPlayerElement, { kind: 'video', src: '/clip.mp4' }), children()] },
  })
  fakePlayback(wrapper.get('video').element as HTMLMediaElement, { duration: 120 })
  return wrapper
}

describe('media timeline marker popover', () => {
  it('imports Popover on demand, not with the timeline', () => {
    const source = readFileSync('packages/lab/src/MediaPlayer/MediaTimelineMarker.vue', 'utf8')
    expect(source).not.toMatch(/import\s*\{[^}]*\bPopover\b[^}]*\}\s*from\s*'@astryx-vue\/core/)
    expect(source).toContain('import(\'@astryx-vue/core/Popover\')')
  })

  it('draws the marker button first and opens its content once the popover loads', async () => {
    const wrapper = mountPlayer(() => h(MediaTimeSlider, { markers: [{ time: 75, label: 'Comment thread', content: () => 'Looks good' }] }))
    await nextTick()
    const button = wrapper.get('button[aria-label="Comment thread"]')
    await vi.waitFor(() => expect(button.attributes('aria-haspopup')).toBeDefined(), { timeout: 10_000 })
    await button.trigger('click')
    await flushPromises()
    const content = document.querySelector<HTMLElement>('.astryx-media-timeline__marker-content')
    expect(content?.textContent).toBe('Looks good')
    expect(content?.closest<HTMLElement>('.astryx-popover')?.style.display).not.toBe('none')
  })
})
