<script setup lang="ts">
import type { CodeDiffLineRef, CodeDiffViewMode } from '@astryx-vue/core/CodeDiff'
import { Button } from '@astryx-vue/core/Button'
import { CodeDiff } from '@astryx-vue/core/CodeDiff'
import { HStack, StackItem, VStack } from '@astryx-vue/core/Stack'
import { Text } from '@astryx-vue/core/Text'
import { ref } from 'vue'

const source = {
  path: 'src/cart/total.ts',
  before: `import type {CartItem} from './types';

export function cartTotal(items: CartItem[], discount = 0) {
  let total = 0;
  for (const item of items) {
    total += item.price * item.quantity * (1 - discount);
  }
  return total;
}
`,
  after: `import type {CartItem} from './types';
import {roundCurrency} from '../money';

export function cartTotal(items: CartItem[], discount = 0): number {
  const subtotal = items.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0,
  );
  return roundCurrency(subtotal * (1 - discount));
}
`,
}

const viewMode = ref<CodeDiffViewMode>('unified')
const selected = ref<CodeDiffLineRef | null>(null)

function toggleViewMode(): void {
  viewMode.value = viewMode.value === 'unified' ? 'split' : 'unified'
}

function isSelectedLine(lineRef: CodeDiffLineRef): boolean {
  return selected.value != null
    && lineRef.side === selected.value.side
    && lineRef.lineNumber === selected.value.lineNumber
}
</script>

<template>
  <VStack :gap="3">
    <HStack v-align="center" :gap="2">
      <StackItem size="fill">
        <Text type="supporting" color="secondary">
          {{ selected == null ? 'Click a line number to select a line.' : `Selected ${selected.side} line ${selected.lineNumber}` }}
        </Text>
      </StackItem>
      <Button
        :label="viewMode === 'unified' ? 'Split view' : 'Unified view'"
        variant="secondary"
        @click="toggleViewMode"
      />
    </HStack>
    <CodeDiff
      :source="source"
      :view-mode="viewMode"
      :on-line-number-click="(lineRef) => { selected = lineRef }"
    >
      <template #renderLineAnnotation="lineRef">
        <Text v-if="isSelectedLine(lineRef)">
          {{ `Comment on ${lineRef.side} line ${lineRef.lineNumber}` }}
        </Text>
      </template>
    </CodeDiff>
  </VStack>
</template>
