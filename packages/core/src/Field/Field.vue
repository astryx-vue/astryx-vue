<script setup lang="ts">
import type { CSSProperties, StyleValue } from 'vue'
import type { FieldProps, FieldSlotProps, FieldSlots } from './types.js'
import { computed, useAttrs, useTemplateRef } from 'vue'
import { useFormLayout } from '../FormLayout/context.js'
import { useInputGroupContext } from '../InputGroup/context.js'
import FieldLabel from './FieldLabel.vue'
import FieldStatus from './FieldStatus.vue'
import '../../styles/field.css'

defineOptions({ name: 'AstryxField', inheritAttrs: false })
const props = withDefaults(defineProps<FieldProps>(), { statusVariant: 'attached' })
const slots = defineSlots<FieldSlots>()
const attrs = useAttrs()
const element = useTemplateRef<HTMLDivElement>('field')
defineExpose({ element })
// 在 InputGroup 里，字段是组的成员：标签、说明、状态和可选必填都由组的外壳负责，
// 字段自己的标签、说明和状态说明只留给读屏，接在组的后面。
const inputGroup = useInputGroupContext()
const inGroup = inputGroup != null
const hasLabelPart = computed(() => Boolean(props.label || props.description || slots.description))
const slotProps = computed<FieldSlotProps>(() => {
  const descriptionId = (props.description || slots.description) ? (props.descriptionId ?? `${props.inputId}-description`) : undefined
  const statusId = props.status?.message ? (props.status.messageId ?? `${props.inputId}-status`) : undefined
  const labelId = props.labelId ?? `${props.inputId}-label`
  const ownLabelId = props.label ? labelId : undefined
  return {
    inputId: props.inputId,
    labelId,
    labelledBy: [inputGroup?.labelId.value, ownLabelId].filter(Boolean).join(' ') || undefined,
    descriptionId,
    statusId,
    describedBy: [inputGroup?.describedBy.value, descriptionId, statusId].filter(Boolean).join(' ') || undefined,
  }
})
const style = computed<CSSProperties>(() => ({ '--astryx-field-width': typeof props.width === 'number' ? `${props.width}px` : props.width }))
const rootStyle = computed<StyleValue>(() => [attrs.style as StyleValue, style.value])
const forwardedAttrs = computed(() => Object.fromEntries(Object.entries(attrs).filter(([key]) => key !== 'class' && key !== 'style')))
const formLayout = useFormLayout()
const horizontalLabels = computed(() => !inGroup && formLayout.value?.direction === 'horizontal-labels')
</script>

<template>
  <div
    ref="field" v-bind="forwardedAttrs" class="astryx-field" :class="attrs.class" :style="rootStyle"
    :data-status-variant="statusVariant" :data-group-label="isGroupLabel || undefined" :data-layout="horizontalLabels ? 'horizontal-labels' : undefined"
    :data-in-group="inGroup || undefined"
  >
    <FieldLabel
      v-if="inGroup"
      :label="label" :input-id="inputId" :label-id="slotProps.labelId"
      :description="description" :description-id="slotProps.descriptionId"
      :is-group-label="isGroupLabel" is-label-hidden :is-disabled="isDisabled"
    >
      <template v-if="$slots.description" #description>
        <slot name="description" />
      </template>
    </FieldLabel>
    <FieldLabel
      v-else-if="hasLabelPart"
      :label="label" :input-id="inputId" :label-id="slotProps.labelId"
      :description="description" :description-id="slotProps.descriptionId"
      :is-group-label="isGroupLabel" :is-label-hidden="isLabelHidden" :is-disabled="isDisabled"
      :is-optional="isOptional" :is-required="isRequired" :label-icon="labelIcon" :label-tooltip="labelTooltip"
      :optional-label="optionalLabel" :required-label="requiredLabel"
    >
      <template v-if="$slots.labelIcon" #labelIcon>
        <slot name="labelIcon" />
      </template>
      <template v-if="$slots.description" #description>
        <slot name="description" />
      </template>
    </FieldLabel>
    <div class="astryx-field-control">
      <slot v-bind="slotProps" />
      <FieldStatus
        :id="slotProps.statusId" :type="status?.type ?? 'success'" :message="status?.message ?? ''"
        :variant="statusVariant === 'tooltip' ? 'attached' : statusVariant" :is-visually-hidden="inGroup || statusVariant === 'tooltip'"
      />
    </div>
  </div>
</template>
