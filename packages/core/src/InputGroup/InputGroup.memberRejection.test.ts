import type { VueWrapper } from '@vue/test-utils'
import type { FieldStatusInput } from '../Field/types.js'
import { mount } from '@vue/test-utils'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { h, nextTick, ref } from 'vue'
import { resetLiveRegionsForTest } from '../composables/internal/announce.js'
import DateInput from '../DateInput/DateInput.vue'
import DateTimeInput from '../DateTimeInput/DateTimeInput.vue'
import NumberInput from '../NumberInput/NumberInput.vue'
import TimeInput from '../TimeInput/TimeInput.vue'
import InputGroup from './InputGroup.vue'

const NUMBER_MESSAGE = 'Invalid number'
const TIME_MESSAGE = 'Invalid time'
const DATE_MESSAGE = 'Invalid date'
const UNAVAILABLE_MESSAGE = 'Enter an available date'

beforeEach(() => {
  vi.stubGlobal('matchMedia', (query: string) => ({
    matches: false,
    media: query,
    addEventListener: () => {},
    removeEventListener: () => {},
    addListener: () => {},
    removeListener: () => {},
    dispatchEvent: () => false,
    onchange: null,
  }))
})

let wrapper: VueWrapper | undefined
let observer: MutationObserver | undefined

afterEach(() => {
  observer?.disconnect()
  wrapper?.unmount()
  wrapper = undefined
  resetLiveRegionsForTest()
  document.body.innerHTML = ''
  vi.unstubAllGlobals()
})

type Child = () => ReturnType<typeof h>

const numberField = (props: Record<string, unknown> = {}): Child => () => h(NumberInput, { label: 'Seats', isLabelHidden: true, modelValue: 5, ...props })
const timeField = (): Child => () => h(TimeInput, { label: 'Time', isLabelHidden: true, presentation: 'text-input', hourFormat: '24h', modelValue: '09:00' })
const nativeDateField = (): Child => () => h(DateInput, { label: 'Day', isLabelHidden: true, presentation: 'native', modelValue: new Date(2026, 2, 20), dateConstraints: [(date: Date) => date.getDay() !== 0] })
const dateField = (): Child => () => h(DateInput, { label: 'Day', isLabelHidden: true, presentation: 'popover', modelValue: new Date(2026, 2, 21) })

function render(children: Child[], groupProps: Record<string, unknown> = {}): VueWrapper {
  wrapper = mount(InputGroup, {
    attachTo: document.body,
    props: { label: 'Booking', ...groupProps },
    slots: { default: () => children.map(child => child()) },
  })
  return wrapper
}

function row(): HTMLElement {
  return document.querySelector<HTMLElement>('.astryx-input-group')!
}

/** 组下方的状态区，不在行里。 */
function groupStatus(): HTMLElement | null {
  return document.querySelector<HTMLElement>('.astryx-input-group-shell > .astryx-field-control > .astryx-field-status')
}

function inputs(): HTMLInputElement[] {
  return [...row().querySelectorAll<HTMLInputElement>('input:not([type="hidden"])')]
}

function alertOf(input: HTMLElement): string {
  const member = input.closest('.astryx-field') ?? input.parentElement!
  return member.querySelector('[role="alert"]')?.textContent?.trim() ?? ''
}

function describedBy(element: Element): string[] {
  return element.getAttribute('aria-describedby')?.split(' ') ?? []
}

async function settle(): Promise<void> {
  for (let i = 0; i < 4; i++)
    await nextTick()
}

/** 记下组状态区的播报和字段 alert 念出的话，按先后。 */
function recordAnnouncements(): string[] {
  const announced: string[] = []
  const last = new Map<Element, string>()
  const read = (): void => {
    const groupLive = document.querySelector('.astryx-input-group-shell > .astryx-field-control > [aria-live="assertive"]')
    const sources: [Element, string][] = []
    if (groupLive)
      sources.push([groupLive, ''])
    row()?.querySelectorAll('[role="alert"]').forEach(alert => sources.push([alert, 'alert: ']))
    for (const [element, prefix] of sources) {
      const text = element.textContent?.trim() ?? ''
      if (text && text !== last.get(element))
        announced.push(`${prefix}${text}`)
      last.set(element, text)
    }
  }
  read()
  announced.length = 0
  observer = new MutationObserver(read)
  observer.observe(document.body, { subtree: true, childList: true, characterData: true })
  return announced
}

async function rejectNumber(input: HTMLInputElement): Promise<void> {
  input.value = 'abc'
  input.dispatchEvent(new Event('input', { bubbles: true }))
  input.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true, cancelable: true }))
  await settle()
}

async function rejectNative(input: HTMLInputElement, date: string): Promise<void> {
  input.value = date
  input.dispatchEvent(new Event('change', { bubbles: true }))
  input.dispatchEvent(new FocusEvent('blur'))
  await settle()
}

async function typeText(input: HTMLInputElement, text: string): Promise<void> {
  input.value = text
  input.dispatchEvent(new Event('input', { bubbles: true }))
  await settle()
}

async function rejectByBlur(input: HTMLInputElement, text: string): Promise<void> {
  await typeText(input, text)
  input.dispatchEvent(new FocusEvent('blur'))
  await settle()
}

describe('inputGroup 收纳组内字段自己的拒绝说明', () => {
  it.each([
    ['NumberInput', numberField(), NUMBER_MESSAGE, (input: HTMLInputElement) => rejectNumber(input), '8'],
    ['TimeInput', timeField(), TIME_MESSAGE, (input: HTMLInputElement) => rejectByBlur(input, '25:99'), '10:30'],
    ['DateInput', dateField(), DATE_MESSAGE, (input: HTMLInputElement) => rejectByBlur(input, 'next tuesday'), ''],
    ['系统日期控件的 DateInput', nativeDateField(), UNAVAILABLE_MESSAGE, (input: HTMLInputElement) => rejectNative(input, '2026-03-22'), ''],
  ] as const)('%s 的拒绝显示在组下方，行和输入框指向它，只念一次，改好后消失', async (_, child, message, reject, fixed) => {
    render([child])
    const announced = recordAnnouncements()
    expect(groupStatus()).toBeNull()
    expect(row().hasAttribute('data-status')).toBe(false)

    const input = inputs()[0]
    await reject(input)
    const status = groupStatus()!
    expect(status.textContent).toContain(message)
    expect(row().contains(status)).toBe(false)
    expect(row().compareDocumentPosition(status) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy()
    expect(row().getAttribute('data-status')).toBe('error')
    expect(status.id).not.toBe('')
    expect(describedBy(row())).toContain(status.id)
    expect(describedBy(input)).toContain(status.id)
    expect(input.getAttribute('aria-invalid')).toBe('true')
    // 字段自己不在行里再显示一遍。
    expect(row().querySelector('.astryx-field-status')).toBeNull()
    expect(alertOf(input)).toBe('')
    await settle()
    expect(announced).toEqual([message])

    await typeText(input, fixed)
    expect(groupStatus()).toBeNull()
    expect(row().hasAttribute('data-status')).toBe(false)
    expect(describedBy(input)).not.toContain(status.id)
    expect(input.getAttribute('aria-invalid')).toBeNull()
    await settle()
    expect(announced).toEqual([message])
  })

  it('好几个字段被拒时只显示最前面那个；后面的由自己的 alert 念，最前面的改好后显示下一个', async () => {
    render([timeField(), numberField()])
    const announced = recordAnnouncements()
    const [time, number] = inputs()
    await rejectByBlur(time, '25:99')
    await rejectNumber(number)
    expect(groupStatus()!.textContent).toContain(TIME_MESSAGE)
    expect(alertOf(time)).toBe('')
    expect(alertOf(number)).toBe(NUMBER_MESSAGE)
    expect(number.getAttribute('aria-invalid')).toBe('true')
    expect(announced).toEqual([TIME_MESSAGE, `alert: ${NUMBER_MESSAGE}`])

    await typeText(time, '10:30')
    expect(groupStatus()!.textContent).toContain(NUMBER_MESSAGE)
    expect(alertOf(number)).toBe('')
    await settle()
    expect(announced).toEqual([TIME_MESSAGE, `alert: ${NUMBER_MESSAGE}`, NUMBER_MESSAGE])
  })

  it('排在前面的字段后被拒时，状态挪到它身上，先前那条不再重念', async () => {
    render([timeField(), numberField()])
    const announced = recordAnnouncements()
    const [time, number] = inputs()
    await rejectNumber(number)
    expect(groupStatus()!.textContent).toContain(NUMBER_MESSAGE)
    await rejectByBlur(time, '25:99')
    expect(groupStatus()!.textContent).toContain(TIME_MESSAGE)
    expect(alertOf(time)).toBe('')
    expect(alertOf(number)).toBe('')
    expect(announced).toEqual([NUMBER_MESSAGE, TIME_MESSAGE])
  })

  it('下一条和正在显示的文字相同时，状态区不重念，由字段自己的 alert 念一次', async () => {
    render([numberField(), numberField({ label: 'Rows' })])
    const announced = recordAnnouncements()
    const [seats, rows] = inputs()
    await rejectNumber(rows)
    await rejectNumber(seats)
    expect(groupStatus()!.textContent).toContain(NUMBER_MESSAGE)
    expect(alertOf(seats)).toBe(NUMBER_MESSAGE)
    expect(alertOf(rows)).toBe('')
    expect(announced).toEqual([NUMBER_MESSAGE, `alert: ${NUMBER_MESSAGE}`])
  })

  it('组自己带说明的 error 状态照样显示，新的拒绝由字段自己的 alert 念', async () => {
    render([numberField()], { status: { type: 'error', message: 'Check the booking' } })
    await settle()
    const announced = recordAnnouncements()
    const [input] = inputs()
    await rejectNumber(input)
    expect(groupStatus()!.textContent).toContain('Check the booking')
    expect(row().getAttribute('data-status')).toBe('error')
    expect(input.getAttribute('aria-invalid')).toBe('true')
    expect(alertOf(input)).toBe(NUMBER_MESSAGE)
    expect(announced).toEqual([`alert: ${NUMBER_MESSAGE}`])
  })

  it('组的说明换成带说明的 error 时，已经显示过的拒绝不再重念；去掉后状态区重新显示它', async () => {
    const groupStatusProp: FieldStatusInput = { type: 'error', message: 'Check the booking' }
    render([numberField()])
    const announced = recordAnnouncements()
    const [input] = inputs()
    await rejectNumber(input)
    await wrapper!.setProps({ status: groupStatusProp })
    await settle()
    expect(groupStatus()!.textContent).toContain('Check the booking')
    expect(alertOf(input)).toBe('')
    expect(announced).toEqual([NUMBER_MESSAGE, 'Check the booking'])

    await wrapper!.setProps({ status: undefined })
    await settle()
    expect(groupStatus()!.textContent).toContain(NUMBER_MESSAGE)
    expect(announced).toEqual([NUMBER_MESSAGE, 'Check the booking', NUMBER_MESSAGE])
  })

  it.each([
    ['不带说明的 error', { type: 'error' } as FieldStatusInput],
    ['warning', { type: 'warning', message: 'Seats are limited' } as FieldStatusInput],
    ['success', { type: 'success', message: 'Looks good' } as FieldStatusInput],
  ])('拒绝期间组的%s状态让位，拒绝消除后恢复', async (_, status) => {
    render([numberField()], { status })
    const [input] = inputs()
    await rejectNumber(input)
    expect(groupStatus()!.textContent).toContain(NUMBER_MESSAGE)
    expect(row().getAttribute('data-status')).toBe('error')
    expect(alertOf(input)).toBe('')

    await typeText(input, '8')
    expect(groupStatus()?.textContent?.trim() || undefined).toBe(status.message)
    expect(row().getAttribute('data-status')).toBe(status.type)
  })

  it('字段自己带说明的 error 状态盖掉拒绝时，组下方不显示这条拒绝；下一个字段的拒绝照常显示', async () => {
    render([numberField({ status: { type: 'error', message: 'Pick 1 to 40 seats' } }), timeField()])
    const [number, time] = inputs()
    await rejectNumber(number)
    expect(groupStatus()).toBeNull()
    expect(row().hasAttribute('data-status')).toBe(false)
    expect(number.getAttribute('aria-invalid')).toBe('true')

    await rejectByBlur(time, '25:99')
    expect(groupStatus()!.textContent).toContain(TIME_MESSAGE)
    expect(alertOf(time)).toBe('')
  })

  it('禁用的字段、卸载的字段不在组下方留下拒绝', async () => {
    const shows = ref(true)
    render([() => shows.value ? numberField()() : h('span')])
    await rejectNumber(inputs()[0])
    expect(groupStatus()).not.toBeNull()
    shows.value = false
    await settle()
    expect(groupStatus()).toBeNull()
    expect(row().hasAttribute('data-status')).toBe(false)

    shows.value = true
    await settle()
    await rejectNumber(inputs()[0])
    expect(groupStatus()).not.toBeNull()
    await wrapper!.setProps({ disabled: true })
    await settle()
    expect(groupStatus()).toBeNull()
  })

  it('没有标签的组也在组下方显示拒绝，行和输入框指向它', async () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
    render([numberField()], { label: undefined })
    const [input] = inputs()
    await rejectNumber(input)
    const status = groupStatus()!
    expect(status.textContent).toContain(NUMBER_MESSAGE)
    expect(row().contains(status)).toBe(false)
    expect(row().querySelector('.astryx-field-status')).toBeNull()
    expect(describedBy(row())).toContain(status.id)
    expect(describedBy(input)).toContain(status.id)
    warn.mockRestore()
  })

  it('dateTimeInput 日期那段的拒绝也显示在组下方', async () => {
    render([() => h(DateTimeInput, { label: 'Starts', isLabelHidden: true, presentation: 'text-input' })])
    const [date] = inputs()
    await rejectByBlur(date, 'tomorrowish')
    expect(groupStatus()!.textContent).toContain(DATE_MESSAGE)
    expect(row().getAttribute('data-status')).toBe('error')
    expect(row().querySelector('.astryx-field-status')).toBeNull()
  })
})
