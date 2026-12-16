<script setup lang="ts">
import type { FieldStatusType } from '../Field/types.js'
import type { InputGroupContext } from './context.js'
import type { InputGroupSize } from './types.js'
import { computed, provide } from 'vue'
import { INPUT_GROUP_KEY } from './context.js'

defineOptions({ name: 'AstryxInputGroupRow' })

const props = defineProps<{
  context: InputGroupContext
  size: InputGroupSize
  disabled: boolean
  statusType?: FieldStatusType
}>()

defineSlots<{
  before?: () => any
  default?: () => any
  after?: () => any
}>()

// 组的 context 从这一行往里提供：组自己的字段外壳在它外面，照常画标签、说明和状态区；
// 行里的字段都是组的成员，不画自己的外壳。
provide(INPUT_GROUP_KEY, props.context)

const groupClass = computed(() => [`size-${props.size}`, { 'is-disabled': props.disabled }])
</script>

<template>
  <div
    class="astryx-input-group"
    :class="groupClass"
    :data-status="statusType"
    role="group"
    :aria-disabled="disabled || undefined"
    :aria-labelledby="context.labelId.value"
    :aria-describedby="context.describedBy.value"
  >
    <div v-if="$slots.before" class="astryx-input-group-addon before">
      <slot name="before" />
    </div>
    <div class="astryx-input-group-field">
      <slot />
    </div>
    <div v-if="$slots.after" class="astryx-input-group-addon after">
      <slot name="after" />
    </div>
  </div>
</template>
