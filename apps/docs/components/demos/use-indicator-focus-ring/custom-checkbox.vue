<script setup lang="ts">
import { useIndicatorFocusRing } from '@astryx-vue/core'
import { Card } from '@astryx-vue/core/Card'
import { CheckboxIndicator } from '@astryx-vue/core/CheckboxIndicator'
import { Heading } from '@astryx-vue/core/Heading'
import { VStack } from '@astryx-vue/core/Stack'
import { Text } from '@astryx-vue/core/Text'
import { VisuallyHidden } from '@astryx-vue/core/VisuallyHidden'
import { ref } from 'vue'

// 只包住 CheckboxIndicator，焦点环跟着方框走，不跟着文字走。
const indicatorRef = ref<HTMLElement | null>(null)
const isChecked = ref(true)

const { focusProps } = useIndicatorFocusRing({ containerRef: indicatorRef })
</script>

<template>
  <Card :width="360" :padding="4">
    <VStack :gap="3">
      <Heading :level="3">
        Workspace sync
      </Heading>

      <!-- focus 事件不冒泡，所以绑在 focusin / focusout 上。 -->
      <label for="workspace-sync" class="focus-ring-row" @focusin="focusProps.onFocus" @focusout="focusProps.onBlur">
        <VisuallyHidden>
          <input id="workspace-sync" v-model="isChecked" type="checkbox">
        </VisuallyHidden>
        <span ref="indicatorRef" class="focus-ring-indicator" data-testid="indicator-ring-wrapper">
          <CheckboxIndicator :state="isChecked ? 'checked' : 'unchecked'" />
        </span>
        <Text type="body" color="primary">
          Auto-save drafts
        </Text>
      </label>

      <Text type="supporting" color="secondary">
        {{ isChecked ? 'Checked. Tab here to ring only the indicator.' : 'Unchecked. Tab here to ring only the indicator.' }}
      </Text>
    </VStack>
  </Card>
</template>

<style scoped>
/* 启用的复选框行用手型光标，和 CheckboxInput 一样。 */
.focus-ring-row {
  display: flex;
  align-items: center;
  gap: var(--astryx-spacing-2);
  cursor: pointer;
}

.focus-ring-indicator {
  display: flex;
}
</style>
