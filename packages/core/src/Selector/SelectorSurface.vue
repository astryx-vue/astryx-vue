<script setup lang="ts">
import type { Component, CSSProperties } from 'vue'
import type { LayerPlacement } from '../layer/position.js'
import type { SelectorDisplayRow } from './selectorOptions.js'
import type { SelectorOption, SelectorSize, SelectorVariant } from './types.js'
import { useSlots, useTemplateRef } from 'vue'
import { LazyBottomSheet } from '../BottomSheet/lazyBottomSheet.js'
import SelectorPanel from './SelectorPanel.vue'
import '../../styles/layer.css'

defineOptions({ name: 'AstryxSelectorSurface' })

defineProps<{
  isSheet: boolean
  sheetOpen: boolean
  sheetLabel: string
  teleportTarget: string | HTMLElement
  isListShown: boolean
  listboxId: string
  showEmpty: boolean
  gridMode: boolean
  fieldLabel: string
  triggerVariant: SelectorVariant
  size: SelectorSize
  placement: LayerPlacement | undefined
  listboxStyle: CSSProperties | undefined
  isKeyboardHighlight: boolean
  searchable: boolean
  isRequired: boolean
  query: string
  searchPlaceholder: string
  clearLabel: string
  rows: SelectorDisplayRow[]
  activeIndex: number
  modelValue: string | number | null
  indicatorPosition: 'start' | 'end'
  actionIndex: number
  loading: boolean
  searching: boolean
  emptyText: string
  isOpen: boolean
  activeDescendant: string | undefined
  mark: Component
  name: string | undefined
  selectorId: string
  disabled: boolean
  hiddenSelectLabel: string
  flatOptions: SelectorOption[]
}>()

const emit = defineEmits<{
  'update:sheetOpen': [open: boolean]
  'motionComplete': [motion: 'entering' | 'exiting']
  'query': [value: string]
  'keydown': [event: KeyboardEvent]
  'select': [option: SelectorOption]
}>()

defineSlots<{
  option?: (props: { option: SelectorOption, isActive: boolean, isSelected: boolean }) => any
  empty?: () => any
}>()

const slots = useSlots()
const listboxRef = useTemplateRef<HTMLElement>('listboxRef')
const panelRef = useTemplateRef<{ focusSearch: () => void }>('panelRef')
const sheetSlot = useTemplateRef<HTMLElement>('sheetSlot')

defineExpose({ listboxRef, panelRef, sheetSlot })
</script>

<template>
  <LazyBottomSheet
    v-if="isSheet"
    :is-open="sheetOpen"
    height="hug"
    :label="sheetLabel"
    :padding="2"
    @update:is-open="emit('update:sheetOpen', $event)"
    @motion-complete="emit('motionComplete', $event)"
  >
    <div ref="sheetSlot" class="astryx-selector-sheet">
      <div class="astryx-selector-sheet-title">
        {{ sheetLabel }}
      </div>
    </div>
  </LazyBottomSheet>
  <Teleport :to="(isSheet && sheetSlot) ? sheetSlot : teleportTarget">
    <div
      v-show="isListShown"
      :id="listboxId"
      ref="listboxRef"
      :role="showEmpty ? 'group' : gridMode ? 'grid' : 'listbox'"
      :aria-label="fieldLabel"
      class="astryx-selector-listbox astryx-layer"
      :class="[{ 'is-sheet': isSheet, 'is-input': triggerVariant === 'input' }, `size-${size}`]"
      :data-placement="isSheet ? undefined : placement"
      :style="listboxStyle"
      :data-keyboard-highlight="isKeyboardHighlight || undefined"
      tabindex="-1"
    >
      <SelectorPanel
        ref="panelRef"
        :searchable="searchable"
        :required="isRequired"
        :query="query"
        :placeholder="searchPlaceholder"
        :clear-label="clearLabel"
        :rows="rows"
        :active-index="activeIndex"
        :model-value="modelValue"
        :indicator-position="indicatorPosition"
        :grid="gridMode"
        :action-index="actionIndex"
        :loading="loading"
        :show-empty="showEmpty"
        :searching="searching"
        :empty-text="emptyText"
        :listbox-id="listboxId"
        :is-open="isOpen"
        :list-shown="isListShown"
        :active-descendant="activeDescendant"
        :mark="mark"
        @query="emit('query', $event)"
        @keydown="emit('keydown', $event)"
        @select="emit('select', $event)"
      >
        <template v-if="slots.option" #option="slotProps">
          <slot name="option" v-bind="slotProps" />
        </template>
        <template v-if="slots.empty" #empty>
          <slot name="empty" />
        </template>
      </SelectorPanel>
    </div>
  </Teleport>

  <select
    v-if="name"
    :id="`${selectorId}-hidden-select`"
    :name="name"
    :value="modelValue ?? ''"
    :disabled="disabled"
    :aria-label="hiddenSelectLabel"
    tabindex="-1"
    style="position: absolute; left: -9999px; width: 1px; height: 1px;"
  >
    <option value="" />
    <option v-for="option in flatOptions" :key="option.value" :value="option.value">
      {{ option.label }}
    </option>
  </select>
</template>
