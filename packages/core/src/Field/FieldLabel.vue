<script setup lang="ts">
import type { FieldLabelProps, FieldLabelSlots } from './types.js'
import { computed, shallowRef, toRaw, useSlots, useTemplateRef } from 'vue'
import { useInputContainer } from '../composables/useInputContainer.js'
import { showsOptionalIndicator, showsRequiredIndicator, useFormLayout } from '../FormLayout/context.js'
import Icon from '../Icon/Icon.vue'
import InfoTip from '../InfoTip/InfoTip.vue'
import { useComponentMessages } from '../locale/context.js'
import { fieldMessages } from '../locale/messages/field.js'
import Text from '../Text/Text.vue'
import { DirectionText } from './DirectionText.js'
import '../../styles/field.css'

defineOptions({ name: 'AstryxFieldLabel' })
const props = withDefaults(defineProps<FieldLabelProps>(), {
  optionalLabel: 'Optional',
  requiredLabel: 'Required',
})
defineSlots<FieldLabelSlots>()
const slots = useSlots()
const messages = useComponentMessages({ field: fieldMessages })
const element = useTemplateRef<HTMLElement>('label')
defineExpose({ element })
const labelId = computed(() => props.labelId ?? `${props.inputId}-label`)
const descriptionId = computed(() => props.descriptionId ?? `${props.inputId}-description`)
/** 字符串当语义图标名交给 Icon，其余当组件渲染。 */
const iconName = computed(() => typeof props.labelIcon === 'string' ? props.labelIcon : undefined)
const icon = computed(() => props.labelIcon && typeof props.labelIcon !== 'string' ? toRaw(props.labelIcon) : undefined)
const formLayout = useFormLayout()
const optionality = computed(() => formLayout.value?.defaultOptionality)
const showOptional = computed(() => showsOptionalIndicator(props.isOptional, props.isRequired, optionality.value))
const showRequired = computed(() => showsRequiredIndicator(props.isRequired, props.isOptional, optionality.value))

const descriptionElement = shallowRef<HTMLElement | null>(null)
function setDescriptionElement(node: unknown): void {
  if (node instanceof HTMLElement)
    descriptionElement.value = node
  else if (node && typeof node === 'object' && '$el' in node && (node as { $el: unknown }).$el instanceof HTMLElement)
    descriptionElement.value = (node as { $el: HTMLElement }).$el
  else
    descriptionElement.value = null
}
/**
 * 点说明等于点标签：交给字段控件。分组标签给一组控件命名，没有单个控件可交。
 * 点在说明里的链接、按钮等控件上，或正在选中文字时，点击留给它们自己。
 */
const forwardsDescriptionClick = computed(() => !props.isGroupLabel)
const descriptionClick = useInputContainer({
  containerRef: descriptionElement,
  inputRef: () => descriptionElement.value?.ownerDocument.getElementById(props.inputId) ?? null,
  disabled: () => !forwardsDescriptionClick.value || props.isDisabled,
})
const hasDescription = computed(() => Boolean(props.description) || Boolean(slots.description))
</script>

<template>
  <div class="astryx-field-label-group" :data-hidden="isLabelHidden || undefined" :data-disabled="isDisabled || undefined">
    <div v-if="label" class="astryx-field-label-row">
      <component :is="isGroupLabel ? 'span' : 'label'" :id="labelId" ref="label" class="astryx-field-label" :class="targetClass" :for="isGroupLabel ? undefined : inputId">
        <span v-if="$slots.labelIcon || icon || iconName" class="astryx-field-label-icon" aria-hidden="true">
          <slot name="labelIcon">
            <Icon v-if="iconName" :icon="iconName" size="sm" />
            <component :is="icon" v-else-if="icon" />
          </slot>
        </span>
        <!-- 没有右到左字母的纯文字在右到左页面上保持写下的顺序；隐藏的标签没有视觉顺序，原样输出。 -->
        <template v-if="isLabelHidden">
          {{ label }}
        </template>
        <DirectionText v-else :text="label" />
        <span v-if="showOptional || showRequired" class="astryx-field-optionality"><span aria-hidden="true"> ∙ </span>{{ showOptional ? optionalLabel : requiredLabel }}</span>
      </component>
      <InfoTip v-if="labelTooltip" class="astryx-field-label-info-tip" :content="labelTooltip" :label="messages.field.labelTooltip(label)" />
    </div>
    <!-- 隐藏标签会切换描述元素；各自渲染 data-pressable-container，确保按在说明上不会被外层可点容器吃掉。 -->
    <span
      v-if="hasDescription && isLabelHidden" :id="descriptionId" :ref="setDescriptionElement" class="astryx-field-description" role="presentation"
      :data-clickable="forwardsDescriptionClick || undefined"
      :data-pressable-container="forwardsDescriptionClick ? 'true' : undefined"
      @click="descriptionClick.onClick"
    >
      <slot name="description">{{ description }}</slot>
    </span>
    <Text
      v-else-if="hasDescription" :id="descriptionId" :ref="setDescriptionElement" type="supporting" class="astryx-field-description" role="presentation"
      :data-clickable="forwardsDescriptionClick || undefined"
      :data-pressable-container="forwardsDescriptionClick ? 'true' : undefined"
      @click="descriptionClick.onClick"
    >
      <slot name="description">
        <DirectionText :text="description ?? ''" />
      </slot>
    </Text>
  </div>
</template>
