<script setup lang="ts">
import type { TourEndReason, TourStep } from '@astryx-vue/lab'
import { Button } from '@astryx-vue/core'
import { Tour } from '@astryx-vue/lab'
import { ref, shallowRef } from 'vue'

const activeId = ref<string | null>(null)
const reason = ref('')
const save = shallowRef<HTMLElement | null>(null)
const share = shallowRef<HTMLElement | null>(null)
const history = shallowRef<HTMLElement | null>(null)

const steps: TourStep[] = [
  { id: 'save', title: 'Save your work', body: 'Changes save automatically to the cloud.', anchorRef: save },
  { id: 'share', title: 'Share with your team', body: 'Invite teammates from here.', anchorRef: share },
  { id: 'history', title: 'Review the history', body: 'Every change stays available here.', anchorRef: history },
]

function end(why: TourEndReason): void {
  reason.value = why
  activeId.value = null
}
</script>

<template>
  <div class="tour-demo">
    <div class="tour-demo__actions">
      <button ref="save" type="button">
        Save draft
      </button>
      <button ref="share" type="button">
        Share
      </button>
      <button ref="history" type="button">
        History
      </button>
    </div>
    <Button class="tour-demo__start" label="Start tour" @click="activeId = 'save'" />
    <span v-if="reason" class="tour-demo__reason">Ended: {{ reason }}</span>
    <Tour v-model:active-id="activeId" :steps="steps" has-backdrop has-step-count has-skip-button @end="end" />
  </div>
</template>

<style scoped>
.tour-demo { display: grid; gap: 16px; width: 100%; }
.tour-demo__actions { display: flex; flex-wrap: wrap; justify-content: center; gap: 8px; }
.tour-demo__actions button { min-height: 36px; padding: 6px 12px; }
.tour-demo__start { justify-self: center; }
.tour-demo__reason { color: var(--astryx-color-text-secondary); font-size: 12px; }
</style>
