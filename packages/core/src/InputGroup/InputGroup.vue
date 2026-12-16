<script setup lang="ts">
import type { InputGroupContext } from './context.js'
import type { InputGroupProps, InputGroupSlots } from './types.js'
import { computed, useId } from 'vue'
import { useDevWarning } from '../composables/useDevWarning.js'
import Field from '../Field/Field.vue'
import { provideSize, useSize } from '../SizeContext/SizeContext.js'
import { useInputGroupDisabled } from './context.js'
import InputGroupRow from './InputGroupRow.vue'
import { useMemberRejections } from './memberRejections.js'
import '../../styles/input-group.css'

defineOptions({ name: 'AstryxInputGroup' })

const props = withDefaults(defineProps<InputGroupProps>(), {
  disabled: false,
  isLabelHidden: false,
  isOptional: false,
  isRequired: false,
})

defineSlots<InputGroupSlots>()
// 显式 size > 外层 SizeContext（Toolbar、InputGroup 等）> 'md'。
const size = useSize(() => props.size, 'md')
provideSize(size)
// 嵌套在已禁用的外层组里时，本组也禁用。
const disabled = useInputGroupDisabled(() => props.disabled)

useDevWarning(
  'InputGroup',
  'has no `label`. Give the group a label (hide it with `isLabelHidden` when the layout already names it), so screen readers name the group and its inputs.',
  () => !props.label,
)

// 组内 DateInput、TimeInput、NumberInput 自己的拒绝说明，作为组的 error 状态显示在组下方。
const rejections = useMemberRejections(() => props.status)
const shownStatus = rejections.shownStatus

const inputId = `astryx-input-group-${useId()}`
const labelId = computed(() => props.label ? `${inputId}-label` : undefined)
const descriptionId = computed(() => props.description ? `${inputId}-description` : undefined)
const statusId = computed(() => shownStatus.value?.message ? `${inputId}-status` : undefined)
const describedBy = computed(() => [descriptionId.value, statusId.value].filter(Boolean).join(' ') || undefined)

const context: InputGroupContext = {
  size,
  disabled,
  labelId,
  describedBy,
  memberRejections: rejections.link,
}
</script>

<template>
  <Field
    class="astryx-input-group-shell"
    :label="label ?? ''"
    :input-id="inputId"
    :description="description"
    :is-label-hidden="isLabelHidden"
    :is-disabled="disabled"
    :is-optional="isOptional"
    :is-required="isRequired"
    :status="shownStatus"
    status-variant="detached"
    :label-tooltip="labelTooltip"
    is-group-label
  >
    <InputGroupRow :context="context" :size="size" :disabled="disabled" :status-type="shownStatus?.type">
      <template v-if="$slots.before" #before>
        <slot name="before" />
      </template>
      <slot />
      <template v-if="$slots.after" #after>
        <slot name="after" />
      </template>
    </InputGroupRow>
  </Field>
</template>
