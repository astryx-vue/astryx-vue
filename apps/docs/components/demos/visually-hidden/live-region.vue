<script setup lang="ts">
import { useAnnounce } from '@astryx-vue/core'
import { Button } from '@astryx-vue/core/Button'
import { HStack, VStack } from '@astryx-vue/core/Stack'
import { Text } from '@astryx-vue/core/Text'
import { VisuallyHidden } from '@astryx-vue/core/VisuallyHidden'
import { computed, shallowRef } from 'vue'

const columns = ['Backlog', 'In progress', 'Done'] as const
const column = shallowRef(0)
const current = computed(() => columns[column.value])
const announce = useAnnounce()

function move(): void {
  column.value = (column.value + 1) % columns.length
  // VisuallyHidden is not a live region. useAnnounce speaks the change.
  announce(`Task moved to ${current.value}`)
}
</script>

<template>
  <VStack :gap="4" h-align="start">
    <Text type="supporting" color="secondary">
      Drag-and-drop and other visual-only changes are silent to screen readers. useAnnounce narrates them.
    </Text>
    <HStack :gap="3" align="center">
      <Button label="Move task" variant="secondary" @click="move" />
      <Text type="body">
        Task is in <Text as="span" weight="bold">
          {{ current }}
        </Text><VisuallyHidden>, of {{ columns.length }} columns</VisuallyHidden>
      </Text>
    </HStack>
  </VStack>
</template>
