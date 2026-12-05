<script setup lang="ts">
import { Heading } from '@astryx-vue/core/Heading'
import { SelectableCard } from '@astryx-vue/core/SelectableCard'
import { Stack } from '@astryx-vue/core/Stack'
import { Text } from '@astryx-vue/core/Text'
import { ref } from 'vue'

const addOns = [
  { id: 'storage', name: 'Extra storage', price: '+$5/mo', desc: '100 GB more space' },
  { id: 'support', name: 'Priority support', price: '+$15/mo', desc: 'Replies within an hour' },
  { id: 'backups', name: 'Daily backups', price: '+$10/mo', desc: 'Kept for 30 days' },
]

// 附加项可以同时开几个：每张卡片是一个复选框，各自开关。
const selected = ref(new Set(['backups']))

function toggle(id: string, isSelected: boolean) {
  const next = new Set(selected.value)
  if (isSelected)
    next.add(id)
  else
    next.delete(id)
  selected.value = next
}
</script>

<template>
  <Stack direction="horizontal" :gap="3">
    <SelectableCard
      v-for="addOn in addOns"
      :key="addOn.id"
      :label="addOn.name"
      :is-selected="selected.has(addOn.id)"
      :width="180"
      @update:is-selected="toggle(addOn.id, $event)"
    >
      <Stack direction="vertical" :gap="1">
        <Heading :level="4">
          {{ addOn.name }}
        </Heading>
        <Text type="large" weight="bold">
          {{ addOn.price }}
        </Text>
        <Text type="supporting" color="secondary">
          {{ addOn.desc }}
        </Text>
      </Stack>
    </SelectableCard>
  </Stack>
</template>
