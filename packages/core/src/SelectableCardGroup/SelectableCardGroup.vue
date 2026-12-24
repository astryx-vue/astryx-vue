<script setup lang="ts">
import type { StyleValue } from 'vue'
import type { SelectableCardInput } from '../SelectableCard/selectableCardInput.js'
import type { SelectableCardGroupEmits, SelectableCardGroupProps, SelectableCardGroupSlots } from './types.js'
import { computed, provide, useAttrs, useId, useTemplateRef, watch } from 'vue'
import { keepFirstRadioInTabOrder, useRadioGroupTabStop } from '../composables/internal/radioGroupTabStop.js'
import Field from '../Field/Field.vue'
import { selectableCardInputKey } from '../SelectableCard/selectableCardInput.js'
import '../../styles/selectable-card-group.css'

defineOptions({ name: 'AstryxSelectableCardGroup', inheritAttrs: false })

const props = withDefaults(defineProps<SelectableCardGroupProps>(), {
  type: 'single',
  orientation: 'horizontal',
  isLabelHidden: false,
  isDisabled: false,
})
const emit = defineEmits<SelectableCardGroupEmits>()
defineSlots<SelectableCardGroupSlots>()

const attrs = useAttrs()
const labelId = `astryx-selectable-card-group-label-${useId()}`
const inputId = `astryx-selectable-card-group-${useId()}`
const descriptionId = `astryx-selectable-card-group-description-${useId()}`
const generatedName = `astryx-selectable-card-group-name-${useId()}`

const isMultiple = computed(() => props.type === 'multiple')
const submitName = computed(() => props.htmlName ?? generatedName)

const labelledBy = computed(() => [labelId, attrs['aria-labelledby']].filter(Boolean).join(' '))
const describedBy = computed(() =>
  [props.description != null && props.description !== '' ? descriptionId : undefined, attrs['aria-describedby']].filter(Boolean).join(' ') || undefined,
)
const groupAttrs = computed(() => Object.fromEntries(
  Object.entries(attrs).filter(([key]) => !['class', 'style', 'aria-labelledby', 'aria-describedby'].includes(key)),
))

const selectedValues = computed<readonly string[]>(() => {
  if (Array.isArray(props.modelValue))
    return props.modelValue
  return typeof props.modelValue === 'string' ? [props.modelValue] : []
})

function commit(next: string | string[] | null): void {
  emit('update:modelValue', next)
  emit('change', next)
}

/**
 * 调用方真的把值清空之后，只留第一张卡片在 Tab 顺序里；调用方保留原值时什么都不动。
 */
const groupRef = useTemplateRef<HTMLElement>('group')
let clearPending = false
const isClearedSingle = computed(() => props.type === 'singleClearable' && props.modelValue == null)
watch(isClearedSingle, (cleared) => {
  if (!cleared || !clearPending || groupRef.value == null)
    return
  clearPending = false
  keepFirstRadioInTabOrder(groupRef.value, generatedName)
}, { flush: 'post' })

/** 单选的单选框按生成的名字分组（页面里唯一），同名 `htmlName` 的另一个表单的组不会串到一起。 */
const membership = computed<SelectableCardInput>(() => ({
  inputType: isMultiple.value ? 'checkbox' : 'radio',
  inputName: isMultiple.value ? submitName.value : generatedName,
  submitName: submitName.value,
  isDisabled: props.isDisabled,
  isClearable: props.type === 'singleClearable',
  rootRef: groupRef,
  isSelected: value => selectedValues.value.includes(value),
  onMemberChange: (value, isSelected) => {
    if (isMultiple.value) {
      const others = selectedValues.value.filter(item => item !== value)
      commit(isSelected ? [...others, value] : others)
      return
    }
    if (isSelected) {
      commit(value)
    }
    else if (props.type === 'singleClearable' && props.modelValue === value) {
      clearPending = true
      commit(null)
    }
  },
}))

provide(selectableCardInputKey, membership)

// 重渲染会重写每个单选框的 `name`；一个都没选中时，Chromium 随后会让 Tab 停在下一个单选框上。
const tabStop = useRadioGroupTabStop(() => generatedName)

function onKeyDown(event: KeyboardEvent): void {
  if (!isMultiple.value)
    tabStop.onKeyDown(event)
}

function onBlur(): void {
  if (!isMultiple.value)
    tabStop.onBlur()
}
</script>

<template>
  <Field
    :label="label"
    :input-id="inputId"
    :label-id="labelId"
    is-group-label
    :is-label-hidden="isLabelHidden"
    :description="description"
    :description-id="descriptionId"
    :is-disabled="isDisabled"
    :class="[attrs.class, containerClass]"
    :style="[attrs.style as StyleValue, containerStyle]"
  >
    <!-- eslint-disable-next-line vue-a11y/no-static-element-interactions -- 元素是 radiogroup 或 group；焦点在里面的卡片输入上，这一层只接冒泡上来的 Tab 和失焦。 -->
    <div
      v-bind="groupAttrs"
      ref="group"
      class="astryx-selectable-card-group"
      :class="controlClass"
      :style="controlStyle"
      :role="isMultiple ? 'group' : 'radiogroup'"
      :aria-labelledby="labelledBy"
      :aria-describedby="describedBy"
      :aria-disabled="isDisabled || undefined"
      :data-orientation="orientation"
      :data-type="type"
      @keydown="onKeyDown"
      @focusout="onBlur"
    >
      <slot />
    </div>
  </Field>
</template>
