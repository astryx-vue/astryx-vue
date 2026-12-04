<script setup lang="ts">
import { Text, VStack } from '@astryx-vue/core'
import { SelectableCardGroup, SelectableCardGroupItem } from '@astryx-vue/lab'
import { ref } from 'vue'

const PLANS = [
  { value: 'basic', name: 'Basic', price: '$9 a month', detail: 'One project' },
  { value: 'pro', name: 'Pro', price: '$29 a month', detail: 'Unlimited projects' },
  { value: 'team', name: 'Team', price: '$99 a month', detail: 'Shared workspaces' },
]

const plan = ref<string | null>('pro')
</script>

<template>
  <SelectableCardGroup v-model="plan" label="Plan" description="Billed monthly. You can change it at any time.">
    <SelectableCardGroupItem v-for="item in PLANS" :key="item.value" :value="item.value" :label="item.name" :width="180">
      <VStack :gap="1">
        <Text type="body" weight="bold">
          {{ item.name }}
        </Text>
        <Text type="body">
          {{ item.price }}
        </Text>
        <Text type="supporting" color="secondary">
          {{ item.detail }}
        </Text>
      </VStack>
    </SelectableCardGroupItem>
  </SelectableCardGroup>
</template>
