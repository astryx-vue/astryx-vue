<script setup lang="ts">
import { HStack, Text, VStack } from '@astryx-vue/core'
import { Rating } from '@astryx-vue/lab'
import { ref } from 'vue'

const score = ref<number | null>(3)
</script>

<template>
  <VStack :gap="3" style="width: fit-content">
    <HStack :gap="2" align="center">
      <Rating v-model="score" label="Your rating" is-clearable />
      <Text color="secondary">
        {{ score ?? 'Not rated' }}
      </Text>
    </HStack>
    <HStack :gap="2" align="center">
      <Rating label="Average" :model-value="4.3" is-read-only size="sm" />
      <Text color="secondary">
        4.3 / 5
      </Text>
    </HStack>
  </VStack>
</template>
