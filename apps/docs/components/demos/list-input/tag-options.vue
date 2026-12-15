<script setup lang="ts">
import type { ListInputColumn } from '@astryx-vue/core'
import { ListInput, proportional, Selector, TextInput, useAnimatedLayout, useReorderable } from '@astryx-vue/core'
import { h, ref, useTemplateRef } from 'vue'

interface TagOption {
  id: string
  color: string
  label: string
}

const COLOR_OPTIONS = [
  { value: 'blue', label: 'Blue' },
  { value: 'green', label: 'Green' },
  { value: 'amber', label: 'Amber' },
  { value: 'red', label: 'Red' },
  { value: 'purple', label: 'Purple' },
]

const tags = ref<TagOption[]>([
  { id: 'tag-new', color: 'blue', label: 'New' },
  { id: 'tag-blocked', color: 'green', label: 'Blocked' },
  { id: 'tag-draft', color: 'amber', label: '' },
  { id: 'tag-review', color: 'purple', label: 'In review' },
])
// 字段错误等到这一格离开过一次再出现。
const touchedLabels = ref<ReadonlySet<string>>(new Set())
let nextId = 0

function createItem(): TagOption {
  nextId += 1
  return { id: `tag-${nextId}`, color: 'blue', label: '' }
}

// 每次挪动落在列表报告的位置：记录的键和挪完后的下标。
const reorderable = useReorderable<string>({
  onReorder: ({ key, to }) => {
    const moved = tags.value.find(tag => tag.id === key)
    if (moved == null)
      return
    const rest = tags.value.filter(tag => tag.id !== key)
    tags.value = [...rest.slice(0, to), moved, ...rest.slice(to)]
  },
})

// 添加和删除时，记录和它后面的内容在这个容器里滑到新位置。
const container = useTemplateRef<HTMLElement>('container')
const animatedLayout = useAnimatedLayout({ containerRef: container })

const columns: ListInputColumn<TagOption>[] = [
  {
    key: 'color',
    header: 'Color',
    width: proportional(1, { minWidth: 120 }),
    renderInput: ({ item, label, isLabelHidden, status, statusVariant, isDisabled, updateItem }) => h(Selector, {
      label,
      isLabelHidden,
      options: COLOR_OPTIONS,
      modelValue: item.color,
      status,
      statusVariant,
      isDisabled,
      onChange: (color: string | number | null) => updateItem({ ...item, color: String(color ?? '') }, 'color'),
    }),
  },
  {
    key: 'label',
    header: 'Label',
    width: proportional(2, { minWidth: 200 }),
    renderInput: ({ item, label, isLabelHidden, status, statusVariant, isDisabled, isLoading, updateItem }) => h(TextInput, {
      label,
      isLabelHidden,
      modelValue: item.label,
      status,
      statusVariant,
      isDisabled,
      isLoading,
      onChange: (nextLabel: string) => updateItem({ ...item, label: nextLabel }, 'label'),
      onBlur: () => {
        if (!touchedLabels.value.has(item.id))
          touchedLabels.value = new Set(touchedLabels.value).add(item.id)
      },
    }),
  },
]

function getItemStatus(tag: TagOption) {
  return tag.color === 'green' && tag.label.trim().toLowerCase() === 'blocked'
    ? { type: 'error' as const, message: `“${tag.label}” cannot use green.` }
    : undefined
}

function getFieldStatus(tag: TagOption, columnKey: string) {
  return columnKey === 'label' && touchedLabels.value.has(tag.id) && tag.label.trim() === ''
    ? { type: 'error' as const, message: 'Enter a label.' }
    : undefined
}
</script>

<template>
  <div ref="container" class="list-input-example">
    <ListInput
      v-model="tags"
      label="Tag options"
      description="Add at least five tags and drag rows to set their order."
      item-name="tag"
      :columns="columns"
      :get-item-key="tag => tag.id"
      :create-item="createItem"
      :reorderable="reorderable"
      :animated-layout="animatedLayout"
      :status="tags.length < 5 ? { type: 'error', message: 'Add at least five tag options.' } : undefined"
      :get-item-status="getItemStatus"
      :get-field-status="getFieldStatus"
    />
  </div>
</template>

<style scoped>
.list-input-example {
  display: grid;
  grid-template-columns: minmax(0, 680px);
}
</style>
