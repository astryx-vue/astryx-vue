import type { ComputedRef } from 'vue'
import type { FieldStatusInput } from '../Field/types.js'
import type { InputGroupContext } from '../InputGroup/context.js'
import type { SelectorOption, SelectorProps, SelectorStatusVariant } from './types.js'
import { computed } from 'vue'
import { fieldStatusPlacement } from '../Field/statusPlacement.js'
import { selectorFieldStatus, selectorStatusGlyph, selectorStatusType } from './selectorStatusRoles.js'
import { selectorTriggerLabelledBy } from './triggerName.js'

export interface SelectorAriaOptions {
  props: SelectorProps
  resolvedPlaceholder: ComputedRef<string>
  selectedOption: ComputedRef<SelectorOption | null>
  fieldLabelId: ComputedRef<string>
  valueId: ComputedRef<string>
  readOnlyId: ComputedRef<string>
  disabledMessageId: ComputedRef<string>
  inGroup: ComputedRef<boolean>
  inputGroup: InputGroupContext | null
  attrs: Record<string, unknown>
  isSearchTrigger: ComputedRef<boolean>
  isReadOnly: ComputedRef<boolean>
  showsDisabledMessage: ComputedRef<boolean>
  optionalLabel: () => string
  requiredLabel: () => string
}

/** 汇总 Selector 的标签、状态、无障碍名称与描述关联。 */
export function useSelectorAria(options: SelectorAriaOptions): {
  fieldLabel: ComputedRef<string>
  hideLabel: ComputedRef<boolean>
  statusType: ComputedRef<string>
  fieldStatus: ComputedRef<FieldStatusInput | undefined>
  effectiveStatusVariant: ComputedRef<SelectorStatusVariant>
  statusGlyph: ComputedRef<'error' | 'warning' | 'success' | undefined>
  displayText: ComputedRef<string>
  callerAriaLabel: ComputedRef<string | undefined>
  triggerAriaLabel: ComputedRef<string | undefined>
  triggerLabelledBy: ComputedRef<string | undefined>
  describedBy: ComputedRef<string | undefined>
  labelMarkerText: ComputedRef<string>
} {
  const { props } = options
  const fieldLabel = computed(() => props.label || options.resolvedPlaceholder.value)
  const hideLabel = computed(() => Boolean(props.isLabelHidden) || !props.label)
  const statusType = computed(() => selectorStatusType(props.status))
  const fieldStatus = computed(() => selectorFieldStatus(props.status, props.statusMessage))
  const effectiveStatusVariant = computed(() => fieldStatusPlacement(props.variant ?? 'default', props.statusVariant ?? 'attached'))
  const statusGlyph = computed(() => selectorStatusGlyph(statusType.value, effectiveStatusVariant.value))
  const displayText = computed(() => options.selectedOption.value?.label ?? options.resolvedPlaceholder.value)
  const callerAriaLabel = computed(() => {
    const external = options.attrs['aria-label']
    return typeof external === 'string' && external !== '' ? external : undefined
  })
  const triggerAriaLabel = computed(() => callerAriaLabel.value ?? (options.inGroup.value ? undefined : props.label))
  const triggerLabelledBy = computed(() => selectorTriggerLabelledBy({
    fieldLabelId: options.fieldLabelId.value,
    valueId: options.valueId.value,
    groupLabelId: options.inGroup.value ? options.inputGroup?.labelId.value : undefined,
    callerLabelledBy: options.attrs['aria-labelledby'],
    includesValue: options.isSearchTrigger.value,
  }))
  const describedBy = computed(() => {
    const callerDescribedBy = typeof options.attrs['aria-describedby'] === 'string'
      ? options.attrs['aria-describedby']
      : undefined
    return [...new Set([
      options.inGroup.value ? options.inputGroup?.describedBy.value : undefined,
      options.isReadOnly.value ? options.readOnlyId.value : undefined,
      options.showsDisabledMessage.value ? options.disabledMessageId.value : undefined,
      callerDescribedBy,
    ].flatMap(part => part?.split(/\s+/) ?? []).filter(Boolean))].join(' ') || undefined
  })
  const labelMarkerText = computed(() => props.isOptional
    ? ` (${options.optionalLabel()})`
    : props.isRequired
      ? ` (${options.requiredLabel()})`
      : '')

  return {
    fieldLabel,
    hideLabel,
    statusType,
    fieldStatus,
    effectiveStatusVariant,
    statusGlyph,
    displayText,
    callerAriaLabel,
    triggerAriaLabel,
    triggerLabelledBy,
    describedBy,
    labelMarkerText,
  }
}
