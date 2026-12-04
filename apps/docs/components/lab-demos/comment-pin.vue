<script setup lang="ts">
import type { CommentUser } from '@astryx-vue/lab'
import { CommentPin } from '@astryx-vue/lab'
import { ref } from 'vue'

const PEOPLE = {
  ada: {
    id: 'ada',
    name: 'Ada Lovelace',
    src: 'https://i.pravatar.cc/80?img=47',
  },
  lin: {
    id: 'lin',
    name: 'Lin Chen',
    src: 'https://i.pravatar.cc/80?img=32',
  },
  mira: {
    id: 'mira',
    name: 'Mira Patel',
    src: 'https://i.pravatar.cc/80?img=5',
  },
} as const satisfies Record<string, CommentUser>

const selected = ref<'content' | 'margin' | null>('content')

function select(id: 'content' | 'margin', isSelected: boolean): void {
  selected.value = isSelected ? id : null
}
</script>

<template>
  <div class="comment-pin-canvas">
    <img
      src="https://images.unsplash.com/photo-1558655146-d09347e92766?w=1040&h=600&fit=crop&auto=format"
      alt="Design materials arranged on a desk"
    >
    <div class="comment-pin-canvas__over">
      <CommentPin
        label="Open 4 grouped annotations over the image"
        :participants="[PEOPLE.ada, PEOPLE.lin]"
        :thread-count="4"
        :is-selected="selected === 'content'"
        @selected-change="isSelected => select('content', isSelected)"
      />
    </div>
    <div class="comment-pin-canvas__margin">
      <div class="comment-pin-canvas__margin-marker">
        <CommentPin
          label="Open margin annotation from Mira"
          :participants="[PEOPLE.mira]"
          :is-selected="selected === 'margin'"
          @selected-change="isSelected => select('margin', isSelected)"
        />
      </div>
    </div>
  </div>
</template>

<style scoped>
.comment-pin-canvas {
  position: relative;
  width: 100%;
  max-width: 520px;
  height: 300px;
  overflow: hidden;
  border-radius: var(--astryx-radius-container);
  background-color: var(--astryx-color-background-surface);
  box-shadow: var(--astryx-shadow-med);
}

.comment-pin-canvas img {
  display: block;
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.comment-pin-canvas__over {
  position: absolute;
  inset-inline-start: 38%;
  inset-block-start: 34%;
  transform: translateY(-100%);
}

.comment-pin-canvas__margin {
  position: absolute;
  inset-block: 0;
  inset-inline-end: 0;
  width: 72px;
  background-color: var(--astryx-color-background-muted);
  border-inline-start: 1px solid var(--astryx-color-border);
}

.comment-pin-canvas__margin-marker {
  position: absolute;
  inset-inline-start: 50%;
  inset-block-start: 66%;
  transform: translateY(-100%);
}
</style>
