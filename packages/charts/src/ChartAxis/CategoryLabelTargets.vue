<script setup lang="ts">
import type { LabelRoomStore, LabelTarget } from './labelRoom.js'
import { onScopeDispose, shallowRef, watch } from 'vue'
import TruncationTarget from '../Chart/TruncationTarget.vue'

defineOptions({ name: 'AstryxChartCategoryLabelTargets' })

const props = defineProps<{
  store: LabelRoomStore
}>()

const targets = shallowRef<readonly LabelTarget[]>(props.store.getTargets())

watch(() => props.store, (store, _prev, onCleanup) => {
  targets.value = store.getTargets()
  const unsubscribe = store.subscribe(() => {
    targets.value = store.getTargets()
  })
  onCleanup(unsubscribe)
}, { immediate: true })

onScopeDispose(() => {
  targets.value = []
})
</script>

<template>
  <TruncationTarget
    v-for="target in targets"
    :key="target.key"
    class="astryx-chart__category-label-target"
    :data-label="target.text"
    :box="target.box"
    :rotation="target.rotation"
    :text="target.text"
  />
</template>
