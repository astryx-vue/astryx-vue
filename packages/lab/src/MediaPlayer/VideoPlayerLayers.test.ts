import type { MediaTimelineMarker } from './types.js'
import { enableAutoUnmount, flushPromises, mount } from '@vue/test-utils'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { effectScope, nextTick, shallowRef } from 'vue'
import { fakePlayback } from './testing/fakeMedia.js'
import { IDLE_DELAY_MS, useControlsVisibility } from './useControlsVisibility.js'
import VideoPlayer from './VideoPlayer.vue'

enableAutoUnmount(afterEach)

afterEach(() => {
  vi.useRealTimers()
})

const MARKERS: MediaTimelineMarker[] = [
  { time: 30, label: 'First comment', content: () => 'One' },
  { time: 75, label: 'Second comment', content: () => 'Two' },
]

async function mountWithMarkers(markers: MediaTimelineMarker[] = MARKERS) {
  const wrapper = mount(VideoPlayer, {
    attachTo: document.body,
    props: { src: '/clip.mp4', label: 'Product tour', markers },
  })
  const video = wrapper.get('video').element as HTMLVideoElement
  const playback = fakePlayback(video, { duration: 120 })
  await nextTick()
  return { wrapper, video, playback, bar: wrapper.get('.astryx-video-player__bar') }
}

async function openMarker(wrapper: Awaited<ReturnType<typeof mountWithMarkers>>['wrapper'], label: string): Promise<void> {
  const button = wrapper.get(`button[aria-label="${label}"]`)
  await vi.waitFor(() => expect(button.attributes('aria-haspopup')).toBeDefined(), { timeout: 10_000 })
  await button.trigger('click')
  await flushPromises()
}

describe('videoPlayer layers the bar opened', () => {
  it('keeps the bar drawn before playback while a marker popover it opened is open', async () => {
    const { wrapper, bar } = await mountWithMarkers()
    expect(bar.attributes('data-before-playback')).toBe('true')

    await openMarker(wrapper, 'First comment')
    expect(bar.attributes('data-before-playback')).toBeUndefined()

    await wrapper.get('button[aria-label="First comment"]').trigger('click')
    await flushPromises()
    expect(bar.attributes('data-before-playback')).toBe('true')
  })

  it('releases the layer of a marker removed while its popover is open', async () => {
    const { wrapper, bar } = await mountWithMarkers()
    await openMarker(wrapper, 'First comment')
    expect(bar.attributes('data-before-playback')).toBeUndefined()

    await wrapper.setProps({ markers: [MARKERS[1]] })
    await flushPromises()
    expect(bar.attributes('data-before-playback')).toBe('true')
  })
})

describe('useControlsVisibility layers', () => {
  it('records each layer by its owner, so one closing leaves another open', () => {
    vi.useFakeTimers()
    const state = shallowRef({ isPaused: false, isEnded: false } as never)
    const scope = effectScope()
    const visibility = scope.run(() => useControlsVisibility(state))!
    visibility.holdLayer('marker-a', true)
    visibility.holdLayer('marker-b', true)
    visibility.holdLayer('marker-a', false)
    expect(visibility.isLayerOpen.value).toBe(true)
    vi.advanceTimersByTime(IDLE_DELAY_MS)
    expect(visibility.isControlsVisible.value).toBe(true)

    visibility.holdLayer('marker-b', false)
    expect(visibility.isLayerOpen.value).toBe(false)
    vi.advanceTimersByTime(IDLE_DELAY_MS)
    expect(visibility.isControlsVisible.value).toBe(false)
    scope.stop()
  })
})
