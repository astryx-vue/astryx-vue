<script setup lang="ts">
import { SelectableCard, SelectableCardGroup, Text, VStack } from '@astryx-vue/core'
import { ref } from 'vue'

const WRAPS = [
  { value: 'paper', name: 'Paper', price: '$3' },
  { value: 'fabric', name: 'Fabric', price: '$6' },
  { value: 'box', name: 'Gift box', price: '$9' },
]

const wrap = ref<string | null>('paper')
</script>

<template>
  <SelectableCardGroup v-model="wrap" type="singleClearable" label="Gift wrap" description="Optional. Press the chosen wrap again to clear it.">
    <SelectableCard v-for="item in WRAPS" :key="item.value" :value="item.value" :label="item.name" :width="140">
      <VStack :gap="1">
        <Text type="body" weight="bold">
          {{ item.name }}
        </Text>
        <Text type="supporting" color="secondary">
          {{ item.price }}
        </Text>
      </VStack>
    </SelectableCard>
  </SelectableCardGroup>
</template>
