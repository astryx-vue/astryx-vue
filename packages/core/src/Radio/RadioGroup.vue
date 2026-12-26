<script setup lang="ts">
import type { CSSProperties, StyleValue } from 'vue'
import type { RadioChangeEvent, RadioGroupEmits, RadioGroupProps, RadioGroupSlots, RadioValue } from './types.js'
import { computed, provide, shallowRef, useAttrs, useId, useTemplateRef, watch } from 'vue'
import { keepFirstRadioInTabOrder, useRadioGroupTabStop } from '../composables/internal/radioGroupTabStop.js'
import Field from '../Field/Field.vue'
import { useFieldPartStyling } from '../Field/fieldParts.js'
import { useAriaRequired } from '../FormLayout/context.js'
import Tooltip from '../Tooltip/Tooltip.vue'
import { isElement } from '../utils/nodeType.js'
import VisuallyHidden from '../VisuallyHidden/VisuallyHidden.vue'
import Radio from './Radio.vue'
import { radioContextKey, radioFormContextKey } from './types.js'
import '../../styles/radio.css'

defineOptions({ name: 'AstryxRadioGroup', inheritAttrs: false })
const props = withDefaults(defineProps<Omit<RadioGroupProps, 'modelValue'>>(), {
  statusVariant: 'detached',
  isClearable: false,
})
const emit = defineEmits<RadioGroupEmits>()
defineSlots<RadioGroupSlots>()
const attrs = useAttrs()
const parts = useFieldPartStyling({
  component: 'RadioList',
  props,
  attrs,
  reservedAttrs: ['aria-labelledby', 'aria-describedby', 'aria-invalid', 'aria-required'],
})
const model = defineModel<RadioValue | null>({ required: true })
const ariaRequired = useAriaRequired(props)
const generatedName = `astryx-radio-${useId()}`
const groupName = computed(() => props.name ?? generatedName)
const group = useTemplateRef<HTMLDivElement>('group')
const generatedId = `astryx-radio-group-${useId()}`
const inputId = computed(() => props.id ?? generatedId)
const style = computed<CSSProperties>(() => ({ '--astryx-field-width': typeof props.width === 'number' ? `${props.width}px` : props.width }))
const disabledMessage = computed(() => props.disabledMessage?.trim() || undefined)
const disabledMessageId = computed(() => disabledMessage.value ? `${inputId.value}-disabled` : undefined)

defineExpose({ element: group })

function groupDescribedBy(fieldDescribed?: string): string | undefined {
  return [attrs['aria-describedby'], fieldDescribed, props.isDisabled ? disabledMessageId.value : undefined].filter(Boolean).join(' ') || undefined
}

function select(value: RadioValue, event: Event): void {
  if (props.isDisabled || props.isReadOnly)
    return
  const changeEvent: RadioChangeEvent = new CustomEvent('change', { cancelable: true, detail: { value, originalEvent: event } })
  if (event.defaultPrevented)
    changeEvent.preventDefault()
  model.value = value
  emit('change', value, changeEvent)
}

let clearPending = false
const isCleared = computed(() => model.value == null || model.value === '')
watch(isCleared, (cleared) => {
  if (!cleared || !clearPending || group.value == null)
    return
  clearPending = false
  keepFirstRadioInTabOrder(group.value, groupName.value)
}, { flush: 'post' })

function clear(event: Event): void {
  if (!props.isClearable || props.isDisabled || props.isReadOnly)
    return
  clearPending = true
  const changeEvent: RadioChangeEvent = new CustomEvent('change', { cancelable: true, detail: { value: null, originalEvent: event } })
  model.value = null
  emit('change', null, changeEvent)
}

const tabStop = useRadioGroupTabStop(() => groupName.value)

/**
 * Chromium 在空值单选组中会记住上次聚焦的项，下次 Tab/Shift+Tab 进入会跳回该项。
 * 焦点离开空值组时重写单选框的 name 清除该记忆，使 Tab 落在首项、Shift+Tab 落在末项。
 */
function clearRadioFocusMemory(event: FocusEvent): void {
  const current = event.currentTarget
  const next = event.relatedTarget
  if (!isCleared.value || !isElement(current) || (isElement(next) && current.contains(next)))
    return
  const radios = Array.from(current.querySelectorAll<HTMLInputElement>('input[type="radio"]'))
    .filter(radio => radio.name === groupName.value)
  if (radios.some(radio => radio.checked))
    return
  for (const radio of radios)
    radio.name = groupName.value
}

function onGroupFocusOut(event: FocusEvent): void {
  tabStop.onBlur()
  clearRadioFocusMemory(event)
}

const selectedDisabledHolds = shallowRef(0)
function holdSelectedDisabled(): () => void {
  selectedDisabledHolds.value += 1
  let released = false
  return () => {
    if (released)
      return
    released = true
    selectedDisabledHolds.value -= 1
  }
}

provide(radioFormContextKey, {
  detachesFromForm: computed(() => Boolean(props.isDisabled) || selectedDisabledHolds.value > 0),
  holdSelectedDisabled,
})

provide(radioContextKey, {
  name: groupName,
  selectedValue: model,
  select,
  clear,
  isClearable: computed(() => props.isClearable),
  isGroupDisabled: computed(() => props.isDisabled ?? false),
  isGroupReadOnly: computed(() => props.isReadOnly ?? false),
  isRequired: computed(() => (props.isRequired && !props.isOptional) ?? false),
  hasErrorStatus: computed(() => props.status?.type === 'error'),
  disabledMessage,
  disabledMessageId,
  size: computed(() => props.size),
})
</script>

<template>
  <Field
    class="astryx-radio-group" :class="[attrs.class, parts.containerClass.value]" :style="[style, attrs.style as StyleValue, parts.containerStyle.value]" :data-orientation="orientation"
    :label="label" :input-id="inputId" is-group-label :description="description" :width="width"
    :is-label-hidden="isLabelHidden" :is-disabled="isDisabled" :is-optional="isOptional" :is-required="isRequired"
    :label-icon="labelIcon" :label-tooltip="labelTooltip" :optional-label="optionalLabel" :required-label="requiredLabel"
    :status="status" :status-variant="statusVariant"
  >
    <template v-if="$slots.labelIcon" #labelIcon>
      <slot name="labelIcon" />
    </template>
    <template #default="field">
      <Tooltip :content="disabledMessage" :is-enabled="disabledMessage != null" focus-trigger="always" placement="above">
        <div ref="group" class="astryx-radio-group-list" :class="controlClass" :style="controlStyle" role="radiogroup" v-bind="parts.forwardedAttrs()" :aria-labelledby="[field.labelledBy, attrs['aria-labelledby']].filter(Boolean).join(' ') || undefined" :aria-describedby="groupDescribedBy(field.describedBy)" :aria-disabled="isDisabled || undefined" :aria-invalid="status?.type === 'error' ? true : undefined" :aria-required="ariaRequired" @keydown="tabStop.onKeyDown" @focusout="onGroupFocusOut">
          <Radio
            v-for="option in options" :key="option.value"
            :value="option.value" :label="option.label" :description="option.description"
            :is-disabled="option.isDisabled"
          />
          <slot />
        </div>
      </Tooltip>
      <VisuallyHidden v-if="isDisabled && disabledMessageId" :id="disabledMessageId">
        {{ disabledMessage }}
      </VisuallyHidden>
    </template>
  </Field>
</template>
