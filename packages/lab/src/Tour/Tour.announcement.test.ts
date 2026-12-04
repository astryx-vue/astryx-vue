import type { TourStep } from './types.js'
import { flushPromises, mount } from '@vue/test-utils'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { defineComponent, h, nextTick, ref, shallowRef } from 'vue'
import Tour from './Tour.vue'

const announce = vi.hoisted(() => vi.fn())

vi.mock('@astryx-vue/core', async (importOriginal) => {
  const actual = await importOriginal<typeof import('@astryx-vue/core')>()
  return { ...actual, useAnnounce: () => announce }
})

afterEach(() => {
  document.body.innerHTML = ''
  announce.mockClear()
})

async function flush(): Promise<void> {
  await nextTick()
  await flushPromises()
  await nextTick()
  await flushPromises()
}

describe('tour announcements', () => {
  it('leaves focus where the person placed it and announces the step instead', async () => {
    const activeId = ref<string | null>(null)
    const anchor = shallowRef<HTMLElement | null>(null)
    const steps: TourStep[] = [{ id: 'first', title: 'Filters', body: 'Narrow the list', anchorRef: anchor }]
    const wrapper = mount(defineComponent({
      setup: () => () => [
        h('input', { 'aria-label': 'Search' }),
        h('button', { ref: anchor, type: 'button' }, 'Filters'),
        h(Tour, {
          steps,
          'activeId': activeId.value,
          'onUpdate:activeId': (id: string) => { activeId.value = id },
          'onEnd': () => { activeId.value = null },
        }),
      ],
    }), { attachTo: document.body })
    const search = document.querySelector<HTMLInputElement>('input')!
    search.focus()
    activeId.value = 'first'
    await flush()
    expect(document.querySelector('section.astryx-tour-callout')).not.toBeNull()
    expect(document.activeElement).toBe(search)
    expect(announce).toHaveBeenCalledWith('Filters', 'polite')
    wrapper.unmount()
  })
})
