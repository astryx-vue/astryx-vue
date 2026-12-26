<script setup lang="ts">
import type { VNodeChild } from 'vue'
import type { LabelFieldHost } from './labelFieldHost.js'
import type { SelectableCardEmits, SelectableCardProps, SelectableCardSlots } from './types.js'
import { Comment, computed, Fragment, h, isVNode, onBeforeUnmount, onMounted, provide, Text, useId, useSlots, useTemplateRef } from 'vue'
import Card from '../Card/Card.vue'
import { INTERACTIVE_SELECTORS, useClickableContainer } from '../composables/useClickableContainer.js'
import { usePressFeedback } from '../composables/usePressFeedback.js'
import { useIndicator } from '../Indicator/useIndicator.js'
import { readLayerScoped } from '../layer/scopedProvide.js'
import { handleClearableRadioSpace } from '../Radio/clearableRadioSpace.js'
import { isImeKeyEvent } from '../utils/ime.js'
import VisuallyHidden from '../VisuallyHidden/VisuallyHidden.vue'
import { LabelFieldHostProvider } from './labelFieldHost.js'
import { selectableCardInputKey } from './selectableCardInput.js'
import { selectableCardPartsKey } from './selectableCardParts.js'
import '../../styles/clickable-card.css'
import '../../styles/selectable-card-group.css'

defineOptions({ name: 'AstryxSelectableCard' })

const props = withDefaults(defineProps<SelectableCardProps>(), {
  elevation: 'none',
  isSelected: undefined,
  isDisabled: false,
  variant: 'default',
})

const emit = defineEmits<SelectableCardEmits>()
defineSlots<SelectableCardSlots>()
const slots = useSlots()

const cardRef = useTemplateRef<{ element: HTMLElement | null }>('card')
const interactiveRef = useTemplateRef<{ element: HTMLElement | null }>('interactive')
const containerRef = computed(() => cardRef.value?.element ?? null)
const controlRef = computed(() => interactiveRef.value?.element ?? null)

/**
 * 带 `value`、没绑 `isSelected` 的卡片是外面卡片组的成员。绑了 `isSelected` 的卡片始终独立，
 * 哪怕 `value` 是从属性展开里带进来的。组外的成员没有选中状态可显示或修改，所以按禁用处理。
 */
const groupContext = readLayerScoped(selectableCardInputKey)
const memberValue = computed(() => props.value != null && props.isSelected === undefined ? props.value : undefined)
const group = computed(() => memberValue.value == null ? null : groupContext?.value ?? null)
const isStray = computed(() => memberValue.value != null && groupContext == null)
const isSelected = computed(() => {
  const value = memberValue.value
  if (value == null)
    return props.isSelected === true
  return group.value?.isSelected(value) ?? false
})
/** 组禁用或卡片自己禁用，任一即可：组不能启用一张自己禁用的卡片。 */
const isDisabled = computed(() => isStray.value || (group.value?.isDisabled ?? false) || props.isDisabled)
/** 单选框只会选中：原生单选框再点一次仍然选中。可清空的组里，再次激活勾选着的单选框会清空它。 */
const isRadio = computed(() => group.value?.inputType === 'radio')
const clearsWhenChecked = computed(() => isRadio.value && isSelected.value && group.value?.isClearable === true)
const RadioIndicator = useIndicator('radio')
const CheckboxIndicator = useIndicator('checkbox')
const indicatorState = computed(() => isSelected.value ? 'checked' as const : 'unchecked' as const)
const indicatorInputType = computed(() => isRadio.value ? 'radio' as const : 'checkbox' as const)

provide(selectableCardPartsKey, {
  cardRef: containerRef,
  inputRef: controlRef,
  groupRef: computed(() => group.value?.rootRef?.value ?? null),
})

function hasRenderable(node: VNodeChild): boolean {
  if (node == null || node === false || node === true || node === '')
    return false
  if (Array.isArray(node))
    return node.some(hasRenderable)
  if (isVNode(node)) {
    if (node.type === Comment)
      return false
    if (node.type === Text)
      return typeof node.children === 'string' && node.children.trim().length > 0
    if (node.type === Fragment)
      return Array.isArray(node.children) && node.children.some(hasRenderable)
  }
  return true
}

const resolvedIndicator = computed<VNodeChild>(() => {
  const defaultNode = h(isRadio.value ? RadioIndicator.value : CheckboxIndicator.value, {
    state: indicatorState.value,
    isDisabled: isDisabled.value,
  })
  const details = { inputType: indicatorInputType.value, defaultIndicator: defaultNode }
  const indicatorProps = { state: indicatorState.value, isDisabled: isDisabled.value }
  if (props.renderIndicator != null)
    return props.renderIndicator(indicatorProps, details)
  if (slots.indicator != null)
    return slots.indicator({ ...indicatorProps, ...details })
  return defaultNode
})
const showsIndicator = computed(() => hasRenderable(resolvedIndicator.value))
const IndicatorContent = () => resolvedIndicator.value

function requestChange(): void {
  const value = memberValue.value
  if (value == null) {
    const next = !isSelected.value
    emit('update:isSelected', next)
    emit('change', next)
    return
  }
  const owner = group.value
  if (owner == null)
    return
  if (!isRadio.value)
    owner.onMemberChange(value, !isSelected.value)
  else if (!isSelected.value)
    owner.onMemberChange(value, true)
  else if (owner.isClearable)
    owner.onMemberChange(value, false)
}

const handlers = useClickableContainer({
  containerRef,
  interactiveRef: controlRef,
  get disabled() {
    return isDisabled.value
  },
  onClick: requestChange,
})

/** 共用的「点到谁算谁」会跳过只读控件；但在卡片里，只读控件仍然自己接走点击和按键。 */
function belongsToReadOnlyControl(target: Element, card: Element): boolean {
  for (let current: Element | null = target; current != null && current !== card; current = current.parentElement) {
    if (current.matches(INTERACTIVE_SELECTORS))
      return true
  }
  return false
}

function onSurfaceClick(event: MouseEvent): void {
  if (isDisabled.value)
    return
  const card = containerRef.value
  const target = event.target
  if (card != null && target instanceof Element && target !== event.currentTarget && belongsToReadOnlyControl(target, card))
    return
  handlers.onClick(event)
}

/** 卡片里放着别的控件：手指按在它们上面时卡片不亮。 */
const { pressableProps, pressActionProps } = usePressFeedback({ hasOverlay: false, isContainer: true })

const labelFieldId = `astryx-label-field-${useId()}`
const labelFieldTextId = `${labelFieldId}-text`
const labelFieldControlId = `${labelFieldId}-control`
const labelFieldWrapperRef = useTemplateRef<HTMLDivElement>('labelFieldWrapper')
const slotLabelFieldNodes = computed(() => slots.labelField?.())
const hasLabelField = computed(() => hasRenderable(props.labelField) || hasRenderable(slotLabelFieldNodes.value))
const hasDefaultContent = computed(() => hasRenderable(slots.default?.()))
const LabelFieldPropContent = () => props.labelField
const labelFieldHost: LabelFieldHost = {
  label: computed(() => props.label),
  textId: labelFieldTextId,
  controlId: labelFieldControlId,
  isDisabled,
  isPicked: isSelected,
  pick: () => {
    if (!isSelected.value && !isDisabled.value)
      requestChange()
  },
  controlRef,
}

function onKeyDown(event: KeyboardEvent): void {
  if (isImeKeyEvent(event))
    return
  if (isDisabled.value) {
    if (event.key === ' ' || event.key === 'Enter')
      event.preventDefault()
    return
  }
  if (
    hasLabelField.value
    && event.key.length === 1
    && event.key !== ' '
    && !event.ctrlKey
    && !event.metaKey
    && !event.altKey
  ) {
    // 可打印字符直接把焦点移进 labelField 输入框，由浏览器输入该字符。
    labelFieldWrapperRef.value?.querySelector<HTMLElement>('input, textarea')?.focus()
    return
  }
  if (event.key === 'Enter') {
    event.preventDefault()
    // Enter 从不清空。
    if (!clearsWhenChecked.value)
      requestChange()
  }
  else if (event.key === ' ' && group.value?.isClearable === true && isRadio.value) {
    // 勾选着的单选框按 Space 补发 click 执行清空；长按自动重复会被拦下以免松开再次选中。
    handleClearableRadioSpace(event, clearsWhenChecked.value)
  }
}

/**
 * 点勾选着的单选框不会触发 change，所以清空读这次点击。监听在挂载后才加到卡片根上，
 * 排在调用方透传的 click 监听之后：调用方的 click 先跑，清空在后。
 */
function clearOnControlClick(event: MouseEvent): void {
  if (!isDisabled.value && clearsWhenChecked.value && event.target === controlRef.value)
    requestChange()
}
onMounted(() => containerRef.value?.addEventListener('click', clearOnControlClick))
onBeforeUnmount(() => containerRef.value?.removeEventListener('click', clearOnControlClick))

/**
 * 浏览器勾上一个单选框时，会顺手取消同名的另一个。组的值没变时 Vue 不会重写那一个的 `checked`，
 * 所以把同组每个单选框的勾选都按组的值放回去。
 */
function restoreRadioSiblings(input: HTMLInputElement): void {
  const owner = group.value
  if (owner == null || !isRadio.value)
    return
  const root = input.getRootNode() as Document | ShadowRoot
  for (const radio of root.querySelectorAll<HTMLInputElement>('input[type="radio"]')) {
    if (radio.name === owner.inputName)
      radio.checked = owner.isSelected(radio.value)
  }
}

function onInputChange(event: Event): void {
  const input = event.target as HTMLInputElement
  // 受控：浏览器先改了勾选，这里按当前状态放回去，等调用方或组给出新值。
  const wanted = isSelected.value
  if (!isDisabled.value)
    requestChange()
  input.checked = wanted
  restoreRadioSiblings(input)
}

/**
 * 同组的单选框都不进表单：每张卡都离开表单，这一组才只占一个 Tab 停靠点；选中的单选卡片靠下面的隐藏输入提交。
 * 被禁用的复选框卡片也不提交任何东西。
 */
const formOwner = computed(() => {
  if (group.value == null)
    return undefined
  return isRadio.value || isDisabled.value ? '' : undefined
})
const submitsHiddenValue = computed(() => group.value != null && isRadio.value && isSelected.value && !isDisabled.value)
</script>

<template>
  <Card
    ref="card"
    class="astryx-clickable-card astryx-selectable-card"
    :data-disabled="isDisabled ? 'disabled' : undefined"
    :data-selected="isSelected || undefined"
    :elevation="elevation"
    :height="height"
    :max-width="maxWidth"
    :padding="padding"
    :variant="variant"
    :width="width"
    v-bind="isDisabled ? undefined : pressableProps"
    @click="onSurfaceClick"
  >
    <VisuallyHidden
      :id="hasLabelField ? labelFieldControlId : undefined"
      ref="interactive"
      as="input"
      :aria-describedby="hasLabelField ? labelFieldTextId : undefined"
      :aria-disabled="isDisabled || undefined"
      :aria-label="label"
      :checked="isSelected"
      :tabindex="isRadio && isSelected ? 0 : undefined"
      :type="isRadio ? 'radio' : 'checkbox'"
      :name="group?.inputName"
      :value="group == null ? undefined : memberValue"
      :form="formOwner"
      data-astryx-focus-owner=""
      v-bind="pressActionProps"
      @change="onInputChange"
      @keydown="onKeyDown"
    />
    <input v-if="submitsHiddenValue" type="hidden" :name="group!.submitName" :value="memberValue">
    <div v-if="showsIndicator" class="astryx-selectable-card__with-indicator">
      <span aria-hidden="true" class="astryx-selectable-card__indicator">
        <IndicatorContent />
      </span>
      <div class="astryx-selectable-card__content">
        <div
          v-if="hasLabelField"
          ref="labelFieldWrapper"
          class="astryx-selectable-card__label-field"
          :data-alone="!hasDefaultContent || undefined"
        >
          <LabelFieldHostProvider :host="labelFieldHost">
            <slot v-if="$slots.labelField" name="labelField" />
            <LabelFieldPropContent v-else />
          </LabelFieldHostProvider>
        </div>
        <slot />
      </div>
    </div>
    <template v-else>
      <div
        v-if="hasLabelField"
        ref="labelFieldWrapper"
        class="astryx-selectable-card__label-field"
        :data-alone="!hasDefaultContent || undefined"
      >
        <LabelFieldHostProvider :host="labelFieldHost">
          <slot v-if="$slots.labelField" name="labelField" />
          <LabelFieldPropContent v-else />
        </LabelFieldHostProvider>
      </div>
      <slot />
    </template>
  </Card>
</template>
