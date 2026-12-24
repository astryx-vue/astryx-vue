<script setup lang="ts">
import type { DateRange, DateRangeInputEmits, DateRangeInputProps } from './types.js'
import { computed, getCurrentInstance, inject, onMounted, shallowRef, ssrContextKey, useAttrs, useId, useTemplateRef, watch } from 'vue'
import ButtonTooltip from '../Button/ButtonTooltip.vue'
import { useButtonTooltip } from '../Button/useButtonTooltip.js'
import { useBusyAnnouncement } from '../composables/internal/busyAnnouncement.js'
import { devPropError, isDevBuild } from '../composables/internal/devBuild.js'
import { useMatchWhileRead } from '../composables/internal/presentation.js'
import { applyRangeClick } from '../composables/useDateRange.js'
import { usePendingChange } from '../composables/usePendingChange.js'
import { useResolvedLabelHidden } from '../composables/useResolvedLabelHidden.js'
import PassThrough from '../DateInput/DateInputPassThrough.js'
import Field from '../Field/Field.vue'
import FieldIcon from '../Field/FieldIcon.vue'
import { useFieldPartStyling } from '../Field/fieldParts.js'
import { fieldBoxProps, fieldEditorProps } from '../Field/focusOwner.js'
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
import { resolvePickerPresentation } from '../utils/inputPresentation.js'
import { isExistingISODate, plainDateToday } from '../utils/plainDate.js'
import { TOUCH_QUERY } from '../utils/touchQueries.js'
import VisuallyHidden from '../VisuallyHidden/VisuallyHidden.vue'
import DateRangePresets from './DateRangePresets.vue'
import { isPresetRangeAllowed } from './presetRules.js'
import { rangeCalendar, rangeCalendarLoader, rangeSheetLoader } from './rangeCalendarLoader.js'
import { formatRangeDisplay, rangeDay } from './rangeDisplay.js'
import { useDeferredOpen } from './useDeferredOpen.js'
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
  presentation: 'adaptive-bottom-sheet',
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
const validModel = computed<DateRange | null>(() => {
  const value = model.value
  if (value == null || typeof value.start !== 'string' || typeof value.end !== 'string')
    return null
  return isExistingISODate(value.start) && isExistingISODate(value.end) ? value : null
})
const validMin = computed(() => typeof props.min === 'string' && isExistingISODate(props.min) ? props.min : undefined)
const validMax = computed(() => typeof props.max === 'string' && isExistingISODate(props.max) ? props.max : undefined)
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
// 只看主指针，不看宽度：平板也用底部面板，触屏笔记本用弹层。服务端和水合那一趟都按弹层渲染。
const isTouch = useMatchWhileRead(() => props.presentation === 'adaptive-bottom-sheet' ? TOUCH_QUERY : null)
const useSheet = computed(() => resolvePickerPresentation(props.presentation, isTouch.value) === 'sheet')
const surfaceLoader = computed(() => useSheet.value ? rangeSheetLoader : rangeCalendarLoader)
const rangeSheet = rangeSheetLoader.component
// 月历加载好之前弹层不接按钮的按下，由字段自己留着这次打开。
const isCalendarReady = computed(() => rangeCalendar.value != null)

const triggerEl = computed(() => containerRef.value?.querySelector<HTMLElement>('.astryx-date-range-trigger') ?? null)
// 弹层和底部面板只用一个：用底部面板时字段外面不包弹层。
const popoverBindings = computed(() => useSheet.value
  ? {}
  : {
      isOpen: open.value,
      isEnabled: !locked.value && isCalendarReady.value,
      placement: 'below',
      alignment: 'start',
      padding: 0,
      width: 'min(40rem, calc(100vw - 16px))',
      hasCloseButton: false,
      isModal: false,
      role: 'dialog',
      label: messages.value.dateRangeInput.dialogLabel,
      onOpenChange,
    })
// 换了指针、换走了正开着的表面，就把它关掉。
watch(useSheet, () => {
  open.value = false
  pending.value = null
})
// 底部面板第一次打开时才挂上，服务端渲染和只放着的字段里都没有它。
const isSheetMounted = shallowRef(false)
watch(open, (next) => {
  if (next && useSheet.value)
    isSheetMounted.value = true
})

useBusyAnnouncement(busy, () => messages.value.dateInput.loading, () => containerRef.value)

// 服务端和水合那一趟不读时钟（服务端的时区可能跨年），今天还不知道时范围一律写出年份，挂载后再省掉今年的年份。
const isServerOrHydrating = typeof document === 'undefined' || inject(ssrContextKey, undefined) !== undefined || getCurrentInstance()?.vnode.el != null
const today = shallowRef<Date | null>(isServerOrHydrating ? null : new Date())
onMounted(() => {
  today.value ??= new Date()
})
const display = computed(() => formatRangeDisplay(validModel.value, locale.value, calendar.value, today.value, messages.value.dateRangeInput.rangeValue))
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

function onSheetApply(range: DateRange): void {
  commit(range)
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

const deferred = useDeferredOpen({
  field: () => containerRef.value,
  isLocked: () => locked.value,
  loader: () => surfaceLoader.value,
  open: () => onOpenChange(true),
})

function onFieldFocusOut(event: FocusEvent): void {
  const next = event.relatedTarget
  if (deferred.isHeld() && next instanceof Node && !(event.currentTarget as HTMLElement).contains(next))
    deferred.drop()
}

function onFieldKeydown(event: KeyboardEvent): void {
  if (event.key === 'Escape' && deferred.isHeld())
    deferred.drop()
  else if ((event.key === 'Enter' || event.key === ' ') && (event.target as Element | null)?.classList.contains('astryx-date-range-trigger'))
    requestOpenBeforeLoad()
}

// 鼠标或笔移进来、聚焦、按下都是要打开的意图，先开始加载这次要打开的表面，接下来的打开就不用等。
function onFieldPointerEnter(event: PointerEvent): void {
  disabledTooltip.onPointerEnter()
  if (event.pointerType !== 'touch')
    deferred.preload()
}

/** 表面还没加载好时留着这次打开；返回表面是否已经加载好。 */
function requestOpenBeforeLoad(): boolean {
  if (locked.value || open.value)
    return false
  return deferred.holdUntilLoaded()
}

function onOpenChange(next: boolean): void {
  open.value = next
  if (next && validModel.value) {
    cursor.value = rangeDay(validModel.value.start)
    pending.value = null
  }
  if (!next)
    pending.value = null
}

function applyPreset(range: DateRange): void {
  if (locked.value)
    return
  commit(range)
  pending.value = null
  open.value = false
}

function isPresetAllowed(range: DateRange): boolean {
  return isPresetRangeAllowed(range, { ...props, min: validMin.value, max: validMax.value })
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
    // 弹层自己接按钮的按下；底部面板由字段打开。
    if (requestOpenBeforeLoad() && useSheet.value)
      onOpenChange(true)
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
      <component :is="useSheet ? PassThrough : Popover" v-bind="popoverBindings">
        <!-- eslint-disable-next-line vue-a11y/no-static-element-interactions -- 字段外框只监听里面按钮的意图（移入、按下、聚焦、Escape），预加载月历；操作都在按钮上。 -->
        <div
          ref="containerRef"
          v-bind="fieldBoxProps"
          class="astryx-date-range-input astryx-bordered-control" :class="parts.controlClass()" :style="parts.controlStyle()" :data-size="size"
          :data-status="status?.type" :data-disabled="locked || undefined"
          @pointerenter="onFieldPointerEnter"
          @pointerdown="deferred.preload"
          @focusin="deferred.preload"
          @focusout="onFieldFocusOut"
          @keydown="onFieldKeydown"
          @pointerleave="disabledTooltip.onPointerLeave"
        >
          <button
            v-bind="{ ...triggerAttrs(), ...fieldEditorProps }"
            :id="inputId"
            type="button" class="astryx-date-range-trigger"
            :aria-describedby="[attrs['aria-describedby'], field.describedBy, showsDisabledMessage ? disabledMessageId : undefined].filter(Boolean).join(' ') || undefined"
            :aria-invalid="status?.type === 'error' || undefined"
            :aria-busy="busy || undefined" :aria-required="ariaRequired"
            :aria-disabled="locked || undefined"
            :aria-haspopup="useSheet ? 'dialog' : undefined"
            :aria-expanded="useSheet ? open : undefined"
            @click="onTriggerClick" @focus="disabledTooltip.onFocus" @blur="disabledTooltip.onBlur"
          >
            <Icon class="astryx-date-range-icon" icon="calendar" size="sm" />
            <span class="astryx-date-range-value" :data-placeholder="!display || undefined">{{ display || placeholder }}</span>
          </button>
          <IconButton v-if="hasClear && validModel && !locked" class="astryx-input-clear-button" variant="ghost" size="sm" :label="clearLabel" @click="clear">
            <FieldIcon type="clear" />
          </IconButton>
          <Spinner v-if="busy" size="sm" aria-hidden="true" />
          <FieldIcon v-else-if="status" :type="status.type" />
        </div>
        <template #content>
          <div ref="panelEl" class="astryx-date-range-popover">
            <div class="astryx-date-range-panel">
              <DateRangePresets
                v-if="presets?.length" :presets="presets" :current="validModel" :is-disabled="locked"
                :is-range-allowed="isPresetAllowed" @select="applyPreset"
              />
              <component
                :is="rangeCalendar"
                v-if="open && rangeCalendar"
                :cursor="cursor" :calendar="calendar" :month-count="visibleMonths"
                :range="validModel" :pending="pending" :min="validMin" :max="validMax" :date-constraints="dateConstraints"
                :min-range-span="minRangeSpan" :max-range-span="maxRangeSpan" :week-starts-on="weekStartsOn"
                @select="onSelect" @shift="onShift"
              />
            </div>
          </div>
        </template>
      </component>
      <component
        :is="rangeSheet"
        v-if="useSheet && rangeSheet && isSheetMounted"
        v-model:is-open="open"
        :label="label" :value="validModel" :is-commit-blocked="locked" :is-disabled="locked"
        :calendar="calendar" :min="validMin" :max="validMax" :date-constraints="dateConstraints"
        :min-range-span="minRangeSpan" :max-range-span="maxRangeSpan" :week-starts-on="weekStartsOn"
        :presets="presets" :final-focus="triggerEl"
        @apply="onSheetApply"
      />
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
