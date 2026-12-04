<script setup lang="ts">
import { Grid } from '@astryx-vue/core/Grid'
import { SelectableCard } from '@astryx-vue/core/SelectableCard'
import { Text } from '@astryx-vue/core/Text'
import { ref } from 'vue'

const updates = [
  { id: 'email', name: 'Email updates' },
  { id: 'digest', name: 'Weekly digest' },
]

// 每张卡片是一个复选框，各自开关。
const selected = ref(new Set(['digest']))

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
  <Grid :columns="2" :gap="3" :width="420">
    <SelectableCard
      v-for="update in updates"
      :key="update.id"
      elevation="low"
      :is-selected="selected.has(update.id)"
      :label="update.name"
      @update:is-selected="toggle(update.id, $event)"
    >
      <Text type="body" weight="bold">
        {{ update.name }}
      </Text>
      <Text color="secondary" type="supporting">
        The resting shadow stays put — the selection ring layers on top.
      </Text>
    </SelectableCard>
  </Grid>
</template>
