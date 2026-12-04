<script setup lang="ts">
import { HStack, StackItem, Text, VStack } from '@astryx-vue/core'
import { SelectableCardGroup, SelectableCardGroupItem } from '@astryx-vue/lab'
import { ref } from 'vue'

const SPEEDS = [
  { value: 'standard', name: 'Standard', detail: 'Arrives in 5 to 7 business days', price: 'Free' },
  { value: 'express', name: 'Express', detail: 'Arrives in 2 to 3 business days', price: '$8' },
  { value: 'overnight', name: 'Overnight', detail: 'Arrives the next business day', price: '$24' },
]

const speed = ref<string | null>('standard')
</script>

<template>
  <SelectableCardGroup v-model="speed" label="Shipping speed" orientation="vertical">
    <SelectableCardGroupItem v-for="item in SPEEDS" :key="item.value" :value="item.value" :label="item.name" :max-width="420">
      <HStack :gap="3" v-align="center">
        <StackItem size="fill">
          <VStack :gap="1">
            <Text type="body" weight="bold">
              {{ item.name }}
            </Text>
            <Text type="supporting" color="secondary">
              {{ item.detail }}
            </Text>
          </VStack>
        </StackItem>
        <Text type="body">
          {{ item.price }}
        </Text>
      </HStack>
    </SelectableCardGroupItem>
  </SelectableCardGroup>
</template>
