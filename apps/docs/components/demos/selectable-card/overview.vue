<script setup lang="ts">
import { Heading } from '@astryx-vue/core/Heading'
import { SelectableCard } from '@astryx-vue/core/SelectableCard'
import { Stack } from '@astryx-vue/core/Stack'
import { Text } from '@astryx-vue/core/Text'
import { ref } from 'vue'

const plans = [
  { id: 'basic', name: 'Basic', price: '$9/mo', desc: 'For individuals' },
  { id: 'pro', name: 'Pro', price: '$29/mo', desc: 'For small teams' },
  { id: 'enterprise', name: 'Enterprise', price: '$99/mo', desc: 'For organizations' },
]

// 每张卡片是一个复选框，各自切换：选中一张不会取消另一张。
const selected = ref(new Set(['pro']))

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
      v-for="plan in plans"
      :key="plan.id"
      :label="plan.name"
      :is-selected="selected.has(plan.id)"
      :width="180"
      @update:is-selected="toggle(plan.id, $event)"
    >
      <Stack direction="vertical" :gap="1">
        <Heading :level="4">
          {{ plan.name }}
        </Heading>
        <Text type="large" weight="bold">
          {{ plan.price }}
        </Text>
        <Text type="supporting" color="secondary">
          {{ plan.desc }}
        </Text>
      </Stack>
    </SelectableCard>
  </Stack>
</template>
