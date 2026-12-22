<script setup lang="ts">
import type { CollapsibleConfig } from '@astryx-vue/core/Collapsible'
import { CheckboxInput } from '@astryx-vue/core/CheckboxInput'
import { CodeDiff } from '@astryx-vue/core/CodeDiff'
import { VStack } from '@astryx-vue/core/Stack'
import { computed, ref } from 'vue'

interface ReviewFile {
  path: string
  before: string | null
  after: string
}

const files: ReviewFile[] = [
  {
    path: 'src/cart/total.ts',
    before: `import type {CartItem} from './types';

export function cartTotal(items: CartItem[], discount = 0) {
  return items.reduce((sum, item) => sum + item.price, 0) * (1 - discount);
}
`,
    after: `import type {CartItem} from './types';
import {roundCurrency} from '../money';

export function cartTotal(items: CartItem[], discount = 0) {
  const subtotal = items.reduce((sum, item) => sum + item.price, 0);
  return roundCurrency(subtotal * (1 - discount));
}
`,
  },
  {
    path: 'src/money.ts',
    before: null,
    after: `/** Round to whole cents. */
export function roundCurrency(value: number): number {
  return Math.round(value * 100) / 100;
}
`,
  },
]

const viewed = ref<Record<string, boolean>>({})
const open = ref<Record<string, boolean>>({
  'src/cart/total.ts': true,
  'src/money.ts': true,
})

function collapsibleFor(path: string): CollapsibleConfig {
  return {
    isOpen: computed({
      get: () => open.value[path] ?? true,
      set: (next) => {
        open.value[path] = next ?? true
      },
    }),
    onOpenChange: (next) => {
      open.value[path] = next
    },
  }
}

function setViewed(path: string, checked: boolean): void {
  viewed.value[path] = checked
  open.value[path] = !checked
}
</script>

<template>
  <VStack :gap="3">
    <CodeDiff
      v-for="file in files"
      :key="file.path"
      :source="file"
      :collapsible="collapsibleFor(file.path)"
    >
      <template #endContent>
        <CheckboxInput
          label="Viewed"
          :model-value="viewed[file.path] ?? false"
          @update:model-value="(checked) => setViewed(file.path, Boolean(checked))"
        />
      </template>
    </CodeDiff>
  </VStack>
</template>
