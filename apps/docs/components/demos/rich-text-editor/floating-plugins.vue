<script setup lang="ts">
import {
  RichTextEditor,
  RichTextEditorLinkPopoverPlugin,
  RichTextEditorSelectionToolbar,
} from '@astryx-vue/richtext'
import { seed } from './shared'
</script>

<template>
  <RichTextEditor
    label="Notes"
    :default-value="seed"
    placeholder="Select text for the selection toolbar, or place the caret inside a link."
    :min-height="120"
  >
    <RichTextEditorSelectionToolbar />
    <RichTextEditorLinkPopoverPlugin />
  </RichTextEditor>
</template>
