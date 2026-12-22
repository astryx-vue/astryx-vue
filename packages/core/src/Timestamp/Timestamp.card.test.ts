import type { TimestampProps } from './types.js'
import { enableAutoUnmount, mount } from '@vue/test-utils'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { defineComponent, h, nextTick } from 'vue'
import { provideAstryxLocale } from '../locale/index.js'
import Timestamp from './Timestamp.vue'
import { longZoneName } from './tooltipEntries.js'

enableAutoUnmount(afterEach)

const VALUE = '2026-02-19T17:00:00Z'
const HOURS_AGO = () => Math.floor(Date.now() / 1000) - 7200

beforeEach(() => {
  document.body.innerHTML = ''
})

async function openCard(props: TimestampProps, attrs: Record<string, unknown> = {}) {
  const wrapper = mount(Timestamp, { attachTo: document.body, props, attrs })
  await nextTick()
  const time = wrapper.get('time').element as HTMLTimeElement
  time.focus()
  time.dispatchEvent(new FocusEvent('focusin', { bubbles: true }))
  await nextTick()
  await nextTick()
  const card = document.querySelector('.astryx-hover-card') as HTMLElement
  return { card, time, wrapper }
}

describe('timestamp hover card structure', () => {
  it('keeps the copy button inside the row value and the card a description list', async () => {
    const { card } = await openCard({
      value: VALUE,
      format: 'relative',
      tooltipEntries: [
        { label: 'UTC', timezoneID: 'UTC', format: 'system_date_time', isCopyable: true },
        { label: 'Tokyo', timezoneID: 'Asia/Tokyo', format: 'system_date_time' },
      ],
    })
    const rows = card.querySelectorAll('dl > div')
    expect(rows).toHaveLength(2)
    for (const row of rows) {
      expect([...row.children].map(child => child.tagName)).toEqual(['DT', 'DD'])
    }
    expect(rows[0]!.querySelector('dd button')).not.toBeNull()
    expect(rows[1]!.querySelector('button')).toBeNull()
    expect(card.querySelector('dl > div > button, dl > div > .astryx-timestamp__action')).toBeNull()
  })

  it('names a label-less row by its time zone, in a hidden term', async () => {
    const { card } = await openCard({ value: VALUE, format: 'relative', timezoneID: 'Asia/Tokyo' })
    const term = card.querySelector('dl > div > dt')
    expect(term?.textContent?.trim()).toBe(
      new Intl.DateTimeFormat('en', { timeZoneName: 'long' }).formatToParts(new Date(VALUE)).find(part => part.type === 'timeZoneName')?.value,
    )
    expect(term?.classList.contains('astryx-timestamp__zone-name')).toBe(true)
    expect(card.querySelectorAll('dl > div > dd')).toHaveLength(1)
    expect(card.querySelectorAll('button')).toHaveLength(1)
  })
})

describe('timestamp popup semantics', () => {
  it('puts the card relationship on the focusable time and claims no popup state the role lacks', async () => {
    const { card, time } = await openCard({ value: HOURS_AGO(), format: 'relative' })
    expect(time.getAttribute('tabindex')).toBe('0')
    expect(time.getAttribute('aria-controls')).toBe(card.id)
    expect(time.hasAttribute('aria-haspopup')).toBe(false)
    expect(time.hasAttribute('aria-expanded')).toBe(false)
  })

  it('leaves no aria-controls on the time while the card is closed', async () => {
    const wrapper = mount(Timestamp, { attachTo: document.body, props: { value: HOURS_AGO(), format: 'relative' } })
    await nextTick()
    expect(wrapper.get('time').attributes('aria-controls')).toBeUndefined()
  })
})

describe('timestamp pass-through attributes', () => {
  it('keeps a caller aria-label and tabindex, and forwards other attributes to the time', async () => {
    const wrapper = mount(Timestamp, {
      attachTo: document.body,
      props: { value: HOURS_AGO(), format: 'relative' },
      attrs: { 'aria-label': 'Posted 2 hours ago', 'tabindex': -1, 'data-testid': 'stamp', 'id': 'stamp' },
    })
    await nextTick()
    const time = wrapper.get('time')
    expect(time.attributes('aria-label')).toBe('Posted 2 hours ago')
    expect(time.attributes('tabindex')).toBe('-1')
    expect(time.attributes('data-testid')).toBe('stamp')
    expect(time.attributes('id')).toBe('stamp')
  })

  it('names a relative time by the words it shows, then the full date', async () => {
    const wrapper = mount(Timestamp, { attachTo: document.body, props: { value: HOURS_AGO(), format: 'relative' } })
    await nextTick()
    const time = wrapper.get('time')
    const label = time.attributes('aria-label')!
    expect(label.startsWith(`${time.text()}, `)).toBe(true)
    expect(label.endsWith(longZoneName(new Date(), 'en'))).toBe(true)
  })

  it('joins the words and the date with the locale separator', async () => {
    const host = defineComponent({
      setup() {
        provideAstryxLocale('zh-CN')
        return () => h(Timestamp, { value: HOURS_AGO(), format: 'relative' })
      },
    })
    const wrapper = mount(host, { attachTo: document.body })
    await nextTick()
    const time = wrapper.get('time')
    expect(time.attributes('aria-label')!.startsWith(`${time.text()}，`)).toBe(true)
  })
})

describe('timestamp live refresh and focus', () => {
  beforeEach(() => {
    vi.useFakeTimers()
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  it('waits to refresh while the control named by the time has focus, then catches up', async () => {
    const start = new Date('2026-03-25T12:00:00Z')
    vi.setSystemTime(start)
    const Host = defineComponent({
      render: () => h('button', { type: 'button', id: 'owner' }, [
        h(Timestamp, { value: start.getTime() - 30_000, format: 'relative', isLive: true, hasTooltip: false }),
      ]),
    })
    const wrapper = mount(Host, { attachTo: document.body })
    await nextTick()
    const read = () => wrapper.get('time').text()
    expect(read()).toBe('30 seconds ago')

    const button = wrapper.get('#owner').element as HTMLButtonElement
    button.focus()
    await nextTick()
    vi.advanceTimersByTime(20_000)
    await nextTick()
    expect(read()).toBe('30 seconds ago')

    button.blur()
    await nextTick()
    expect(read()).toBe('50 seconds ago')
  })

  it('keeps ticking when nothing it names has focus', async () => {
    const start = new Date('2026-03-25T12:00:00Z')
    vi.setSystemTime(start)
    const wrapper = mount(Timestamp, {
      attachTo: document.body,
      props: { value: start.getTime() - 30_000, format: 'relative', isLive: true, hasTooltip: false },
    })
    await nextTick()
    vi.advanceTimersByTime(20_000)
    await nextTick()
    expect(wrapper.get('time').text()).toBe('50 seconds ago')
  })
})

describe('timestamp hover card formats its rows only when it shows', () => {
  function countFormatters() {
    const Original = Intl.DateTimeFormat
    let builds = 0
    const Counting = function (this: unknown, ...args: ConstructorParameters<typeof Intl.DateTimeFormat>) {
      builds++
      return new Original(...args)
    } as unknown as typeof Intl.DateTimeFormat
    Counting.supportedLocalesOf = Original.supportedLocalesOf
    Intl.DateTimeFormat = Counting
    return {
      builds: () => builds,
      restore: () => {
        Intl.DateTimeFormat = Original
      },
    }
  }

  it('a closed relative card builds only the formatter its accessible name needs', async () => {
    const counter = countFormatters()
    try {
      const wrapper = mount(Timestamp, { props: { value: VALUE, format: 'relative' } })
      await nextTick()
      expect(wrapper.get('time').attributes('aria-label')).toContain('2026')
      expect(counter.builds()).toBe(1)
    }
    finally {
      counter.restore()
    }
  })

  it('formats the rows once the card shows', async () => {
    const { card } = await openCard({ value: VALUE, format: 'relative' })
    expect(card.querySelectorAll('dl > div')).toHaveLength(1)
    expect(card.querySelector('dd')?.textContent).toContain('2026')
  })

  it('warns about an unknown entry zone as the timestamp renders, before the card shows', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
    mount(Timestamp, { props: { value: VALUE, format: 'relative', tooltipEntries: [{ label: 'Bad', timezoneID: 'Not/AZone' }] } })
    expect(warn.mock.calls.some(call => String(call[0]).includes('Not/AZone'))).toBe(true)
    warn.mockRestore()
  })

  it('a pinned time-format timestamp builds no formatter on a later render', async () => {
    const wrapper = mount(Timestamp, { props: { value: VALUE, format: 'time', timezoneID: 'Asia/Tokyo' } })
    const expected = new Intl.DateTimeFormat('en', { hour: 'numeric', minute: '2-digit', timeZone: 'Asia/Tokyo' }).format(new Date('2026-02-19T18:00:00Z'))
    const counter = countFormatters()
    try {
      await wrapper.setProps({ value: '2026-02-19T18:00:00Z' })
      expect(wrapper.get('time').text()).toBe(expected)
      expect(counter.builds()).toBe(0)
    }
    finally {
      counter.restore()
    }
  })

  it('gives each hover card value the direction of its format', async () => {
    const wrapper = mount(defineComponent({
      setup() {
        provideAstryxLocale('ar')
        return () => h(Timestamp, {
          value: VALUE,
          format: 'relative',
          tooltipEntries: [
            { timezoneID: 'UTC', format: 'date_time' },
            { timezoneID: 'UTC', format: 'system_date_time' },
            { timezoneID: 'UTC', format: 'unix_seconds' },
          ],
        })
      },
    }), { attachTo: document.body })
    await nextTick()
    const time = wrapper.get('time').element as HTMLTimeElement
    time.focus()
    time.dispatchEvent(new FocusEvent('focusin', { bubbles: true }))
    await nextTick()
    await nextTick()
    const card = document.querySelector('.astryx-hover-card') as HTMLElement
    const dirs = [...card.querySelectorAll('dd .astryx-timestamp__text')].map(el => el.getAttribute('dir'))
    expect(dirs).toEqual(['rtl', 'ltr', 'ltr'])
  })
})
