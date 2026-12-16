<script setup lang="ts">
import { InputGroup, InputGroupText } from '@astryx-vue/core/InputGroup'
import { NumberInput } from '@astryx-vue/core/NumberInput'
import { ref } from 'vue'

const guests = ref<number | null>(4)
</script>

<template>
  <div style="width: 320px; max-width: 100%">
    <InputGroup label="Guests" description="How many people are coming">
      <NumberInput v-model="guests" label="Number of guests" is-label-hidden />
      <template #after>
        <InputGroupText>people</InputGroupText>
      </template>
    </InputGroup>
  </div>
</template>
