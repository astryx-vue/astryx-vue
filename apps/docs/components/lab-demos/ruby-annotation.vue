<script setup lang="ts">
import { Button, HStack, VStack } from '@astryx-vue/core'
import { RubyAnnotation } from '@astryx-vue/lab'
import { ref } from 'vue'

const hasReadings = ref(true)
const pinyin = [
  { text: '第', reading: 'dì' },
  { text: '一', reading: 'yī' },
  { text: '回', reading: 'huí' },
]
const furigana = [
  { text: '東京', reading: 'とうきょう' },
  { text: '。' },
]
</script>

<template>
  <VStack :gap="3" style="width: fit-content">
    <HStack :gap="4" align="center">
      <RubyAnnotation
        :segments="pinyin"
        :has-readings="hasReadings"
        annotation-lang="zh-Latn"
        lang="zh-Hans"
      />
      <RubyAnnotation
        :segments="furigana"
        :has-readings="hasReadings"
        annotation-lang="ja"
        lang="ja"
      />
    </HStack>
    <Button
      size="sm"
      variant="secondary"
      :label="hasReadings ? 'Hide readings' : 'Show readings'"
      @click="hasReadings = !hasReadings"
    />
  </VStack>
</template>
