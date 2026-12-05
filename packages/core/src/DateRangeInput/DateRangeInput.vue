<script setup lang="ts">
import type { DateRange, DateRangeInputEmits, DateRangeInputProps, DateRangePreset } from './types.js'
import { computed, getCurrentInstance, inject, onBeforeUnmount, onMounted, shallowRef, ssrContextKey, useAttrs, useId, useTemplateRef } from 'vue'
import ButtonTooltip from '../Button/ButtonTooltip.vue'
import { useButtonTooltip } from '../Button/useButtonTooltip.js'
import { useBusyAnnouncement } from '../composables/internal/busyAnnouncement.js'
import { devPropError, isDevBuild } from '../composables/internal/devBuild.js'
import { applyRangeClick, isRangeWithinSpan } from '../composables/useDateRange.js'
import { usePendingChange } from '../composables/usePendingChange.js'
import { useResolvedLabelHidden } from '../composables/useResolvedLabelHidden.js'
import Field from '../Field/Field.vue'
import FieldIcon from '../Field/FieldIcon.vue'
import { useFieldPartStyling } from '../Field/fieldParts.js'
import { useAriaRequired } from '../FormLayout/context.js'
import Icon from '../Icon/Icon.vue'
import IconButton from '../IconButton/IconButton.vue'
import { useCalendarSystem } from '../locale/calendar.js'
import { useAstryxLocale, useComponentMessages } from '../locale/context.js'
import { dateInputMessages } from '../locale/messages/date-input.js'
import { dateRangeInputMessages } from '../locale/messages/date-range-input.js'
import Popover from '../Popover/Popover.vue'
import { useScrollbars } from '../Scrollbars/useScrollbars.js'
import { useSize } from '../SizeContext/SizeContext.js'
import Spinner from '../Spinner/Spinner.vue'
import { calendarAddMonths, calendarMonthOf } from '../utils/calendarSystem.js'
import { plainDateToday } from '../utils/plainDate.js'
import VisuallyHidden from '../VisuallyHidden/VisuallyHidden.vue'
import { isRangeCalendarLoaded, loadRangeCalendar, rangeCalendar } from './rangeCalendarLoader.js'
import { formatRangeDisplay, rangeDay } from './rangeDisplay.js'
import '../../styles/bordered-control.css'
import '../../styles/date-range-input.css'

defineOptions({ name: 'AstryxDateRangeInput', inheritAttrs: false })

const props = withDefaults(defineProps<Omit<DateRangeInputProps, 'modelValue'>>(), {
  modelValue: null,
  monthCount: 2,
  minRangeSpan: 1,
  hasClear: true,
  statusVariant: 'attached',
  isLoading: false,
})

const emit = defineEmits<DateRangeInputEmits>()

// 显式 size > 外层 SizeContext（Toolbar、InputGroup 等）> 'md'。
const size = useSize(() => props.size, 'md')

const model = defineModel<DateRange | null>({ default: null })

if (isDevBuild() && model.value != null && (typeof model.value.start !== 'string' || typeof model.value.end !== 'string')) {
  throw devPropError(
    'DateRangeInput',
    'modelValue',
    'must be null or { start, end } with ISO date strings, for example v-model="{ start: \'2026-01-01\', end: \'2026-01-31\' }". Pass strings, not Date objects.',
  )
}
const attrs = useAttrs()
const parts = useFieldPartStyling({
  component: 'DateRangeInput',
  props,
  attrs,
  reservedAttrs: ['id', 'aria-labelledby', 'aria-describedby', 'aria-required', 'aria-busy', 'aria-disabled', 'aria-invalid', 'aria-expanded', 'aria-controls'],
})
const hideLabel = useResolvedLabelHidden(() => props.isLabelHidden, () => props.labelHidden)
const ariaRequired = useAriaRequired(props)
const messages = useComponentMessages({ dateInput: dateInputMessages, dateRangeInput: dateRangeInputMessages })
const locale = useAstryxLocale()
const calendar = useCalendarSystem(() => props.calendar, 'DateRangeInput')
const generatedId = `astryx-date-range-${useId()}`
const inputId = computed(() => props.id ?? generatedId)
const open = shallowRef(false)
const pending = shallowRef<string | null>(null)
/** 弹出日历第一个月里的任意一天。 */
const cursor = shallowRef(plainDateToday())
const action = usePendingChange(() => props.changeAction)
const busy = computed(() => props.isLoading || action.busy.value)
const locked = computed(() => props.isDisabled || busy.value)
const disabledMessageId = `${generatedId}-disabled`
const disabledMessage = computed(() => props.disabledMessage?.trim() || undefined)
const showsDisabledMessage = computed(() => locked.value && disabledMessage.value != null)
const disabledTooltip = useButtonTooltip(showsDisabledMessage)
const containerRef = useTemplateRef<HTMLDivElement>('containerRef')
const panelEl = useTemplateRef<HTMLElement>('panelEl')
useScrollbars(panelEl)
const visibleMonths = computed(() => props.numberOfMonths ?? props.monthCount)

useBusyAnnouncement(busy, () => messages.value.dateInput.loading, () => containerRef.value)

// 服务端和水合那一趟不读时钟（服务端的时区可能跨年），今天还不知道时范围一律写出年份，挂载后再省掉今年的年份。
const isServerOrHydrating = typeof document === 'undefined' || inject(ssrContextKey, undefined) !== undefined || getCurrentInstance()?.vnode.el != null
const today = shallowRef<Date | null>(isServerOrHydrating ? null : new Date())
onMounted(() => {
  today.value ??= new Date()
})
const display = computed(() => formatRangeDisplay(model.value, locale.value, calendar.value, today.value, messages.value.dateRangeInput.rangeValue))
const placeholder = computed(() => props.placeholder ?? messages.value.dateRangeInput.placeholder)
const clearLabel = computed(() => props.clearLabel ?? messages.value.dateRangeInput.clear(props.label))
// 按钮的名字是一句内置文案：标签加选中的范围（没选时加占位文字），各语言自己决定语序和标点。
const triggerLabel = computed(() => messages.value.dateRangeInput.triggerLabel(props.label, display.value || placeholder.value))

function commit(value: DateRange | null): void {
  if (locked.value)
    return
  model.value = value
  emit('change', value)
  void action.run(value)
}

function onSelect(day: string): void {
  if (locked.value)
    return
  const result = applyRangeClick(pending.value, day, props.minRangeSpan, props.maxRangeSpan)
  pending.value = result.pending
  if (result.commit) {
    commit(result.commit)
    open.value = false
  }
}

function onShift(amount: number): void {
  cursor.value = calendarAddMonths(calendar.value, calendarMonthOf(calendar.value, cursor.value), amount).start
}

// 月历还没加载好时要求的打开先留着，加载好再打开，加载失败就作罢：弹层不会没有月历就出现。
// 留着的时候按钮仍是关着的，再按一下还是打开的意图；在字段外按下、焦点移走或按 Escape 都放弃，
// 之后不会突然在别处弹出来。
let isOpenHeld = false

function onHeldOutsidePress(event: PointerEvent): void {
  const field = containerRef.value
  if (field != null && event.target instanceof Node && !field.contains(event.target))
    dropHeldOpen()
}

function dropHeldOpen(): void {
  isOpenHeld = false
  document.removeEventListener('pointerdown', onHeldOutsidePress, true)
}

function holdOpenUntilLoaded(): void {
  if (isOpenHeld)
    return
  isOpenHeld = true
  document.addEventListener('pointerdown', onHeldOutsidePress, true)
  void loadRangeCalendar().then((isLoaded) => {
    if (!isOpenHeld)
      return
    dropHeldOpen()
    // 已经卸载或者变成不可用的字段什么都不打开。
    if (isLoaded && !locked.value && containerRef.value?.isConnected === true)
      onOpenChange(true)
  })
}

onBeforeUnmount(dropHeldOpen)

function onFieldFocusOut(event: FocusEvent): void {
  const next = event.relatedTarget
  if (isOpenHeld && next instanceof Node && !(event.currentTarget as HTMLElement).contains(next))
    dropHeldOpen()
}

function onFieldKeydown(event: KeyboardEvent): void {
  if (event.key === 'Escape' && isOpenHeld)
    dropHeldOpen()
  else if ((event.key === 'Enter' || event.key === ' ') && (event.target as Element | null)?.classList.contains('astryx-date-range-trigger'))
    requestOpenBeforeLoad()
}

// 鼠标或笔移进来、聚焦、按下都是要打开的意图，先开始加载月历，接下来的打开就不用等。
function preloadCalendar(): void {
  void loadRangeCalendar()
}

function onFieldPointerEnter(event: PointerEvent): void {
  disabledTooltip.onPointerEnter()
  if (event.pointerType !== 'touch')
    preloadCalendar()
}

// 月历加载好之前弹层不接按钮的按下，由字段自己留着这次打开。
const isCalendarReady = computed(() => rangeCalendar.value != null)

function requestOpenBeforeLoad(): void {
  if (!locked.value && !open.value && !isRangeCalendarLoaded())
    holdOpenUntilLoaded()
}

function onOpenChange(next: boolean): void {
  open.value = next
  if (next && model.value) {
    cursor.value = rangeDay(model.value.start)
    pending.value = null
  }
  if (!next)
    pending.value = null
}

function applyPreset(preset: DateRangePreset): void {
  if (locked.value || presetDisabled(preset))
    return
  const range = preset.getRange()
  if (!isRangeWithinSpan(range, props.minRangeSpan, props.maxRangeSpan))
    return
  commit(range)
  pending.value = null
  open.value = false
}

function presetDisabled(preset: DateRangePreset): boolean {
  return !isRangeWithinSpan(preset.getRange(), props.minRangeSpan, props.maxRangeSpan)
}

function clear(event: MouseEvent): void {
  pending.value = null
  commit(null)
  open.value = false
  if (event.detail === 0)
    containerRef.value?.querySelector<HTMLButtonElement>('.astryx-date-range-trigger')?.focus({ preventScroll: true })
}

function triggerAttrs(): Record<string, unknown> {
  const forwarded = parts.forwardedAttrs()
  if (locked.value)
    delete forwarded.onClick
  // 调用方给的 aria-label 优先于内置的名字。
  return { 'aria-label': triggerLabel.value, ...forwarded }
}

function onTriggerClick(event: MouseEvent): void {
  if (!locked.value) {
    requestOpenBeforeLoad()
    return
  }
  event.preventDefault()
  event.stopImmediatePropagation()
}
</script>

<template>
  <Field
    :class="parts.containerClass.value" :style="parts.containerStyle.value"
    :label="label" :input-id="inputId" :description="description" :width="width"
    :is-label-hidden="hideLabel" :is-disabled="locked" :is-optional="isOptional" :is-required="isRequired"
    :label-tooltip="labelTooltip" :status="status" :status-variant="statusVariant"
  >
    <template #default="field">
      <Popover
        :is-open="open" :is-enabled="!locked && isCalendarReady" placement="below" alignment="start"
        :padding="0" width="min(40rem, calc(100vw - 16px))" :has-close-button="false" :is-modal="false"
        role="dialog" :label="messages.dateRangeInput.dialogLabel" @open-change="onOpenChange"
      >
        <!-- eslint-disable-next-line vue-a11y/no-static-element-interactions -- 字段外框只监听里面按钮的意图（移入、按下、聚焦、Escape），预加载月历；操作都在按钮上。 -->
        <div
          ref="containerRef"
          class="astryx-date-range-input astryx-bordered-control" :class="parts.controlClass()" :style="parts.controlStyle()" :data-size="size"
          :data-status="status?.type" :data-disabled="locked || undefined"
          @pointerenter="onFieldPointerEnter"
          @pointerdown="preloadCalendar"
          @focusin="preloadCalendar"
          @focusout="onFieldFocusOut"
          @keydown="onFieldKeydown"
          @pointerleave="disabledTooltip.onPointerLeave"
        >
          <button
            v-bind="triggerAttrs()"
            :id="inputId"
            type="button" class="astryx-date-range-trigger"
            :aria-describedby="[attrs['aria-describedby'], field.describedBy, showsDisabledMessage ? disabledMessageId : undefined].filter(Boolean).join(' ') || undefined"
            :aria-invalid="status?.type === 'error' || undefined"
            :aria-busy="busy || undefined" :aria-required="ariaRequired"
            :aria-disabled="locked || undefined"
            @click="onTriggerClick" @focus="disabledTooltip.onFocus" @blur="disabledTooltip.onBlur"
          >
            <Icon class="astryx-date-range-icon" icon="calendar" size="sm" />
            <span class="astryx-date-range-value" :data-placeholder="!display || undefined">{{ display || placeholder }}</span>
          </button>
          <IconButton v-if="hasClear && model && !locked" class="astryx-input-clear-button" variant="ghost" size="sm" :label="clearLabel" @click="clear">
            <FieldIcon type="clear" />
          </IconButton>
          <Spinner v-if="busy" size="sm" aria-hidden="true" />
          <FieldIcon v-else-if="status" :type="status.type" />
        </div>
        <template #content>
          <div ref="panelEl" class="astryx-date-range-popover">
            <div class="astryx-date-range-panel">
              <div v-if="presets?.length" class="astryx-date-range-presets">
                <button
                  v-for="preset in presets" :key="preset.label" type="button" class="astryx-date-range-preset"
                  :aria-disabled="presetDisabled(preset) || undefined" @click="applyPreset(preset)"
                >
                  {{ preset.label }}
                </button>
              </div>
              <component
                :is="rangeCalendar"
                v-if="open && rangeCalendar"
                :cursor="cursor" :calendar="calendar" :month-count="visibleMonths"
                :range="model" :pending="pending" :min="min" :max="max" :date-constraints="dateConstraints"
                :min-range-span="minRangeSpan" :max-range-span="maxRangeSpan" :week-starts-on="weekStartsOn"
                @select="onSelect" @shift="onShift"
              />
            </div>
          </div>
        </template>
      </Popover>
    </template>
  </Field>
  <VisuallyHidden v-if="showsDisabledMessage" :id="disabledMessageId">
    {{ disabledMessage }}
  </VisuallyHidden>
  <ButtonTooltip
    v-if="showsDisabledMessage"
    :id="`${disabledMessageId}-tooltip`" :anchor="containerRef" :open="disabledTooltip.isOpen.value" :text="disabledMessage ?? ''"
    @pointer-enter="disabledTooltip.onTooltipPointerEnter" @pointer-leave="disabledTooltip.onTooltipPointerLeave"
  />
</template>
