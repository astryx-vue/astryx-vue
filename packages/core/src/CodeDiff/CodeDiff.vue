<script setup lang="ts">
import type { VNodeChild } from 'vue'
import type { CodeDiffEmits, CodeDiffLineRef, CodeDiffProps, CodeDiffSlots } from './types.js'
import { computed, getCurrentInstance, useAttrs, useSlots } from 'vue'
import SyntaxTheme from '../Code/SyntaxTheme.vue'
import CodeDiffInner from './CodeDiffInner.vue'
import '../../styles/code-diff.css'

defineOptions({ name: 'AstryxCodeDiff', inheritAttrs: false })

const props = withDefaults(defineProps<CodeDiffProps>(), {
  viewMode: 'unified',
  language: undefined,
  codeLanguages: undefined,
  hasLineNumbers: true,
  isWrapped: false,
  changeIndicator: 'classic',
  inlineHighlight: 'word',
  hasChangeBackground: true,
  collapsible: true,
  endContent: undefined,
  renderLineAnnotation: undefined,
  onLineNumberClick: undefined,
  maxHeight: undefined,
  syntaxTheme: undefined,
})

const emit = defineEmits<CodeDiffEmits>()
defineSlots<CodeDiffSlots>()
const slots = useSlots()
const attrs = useAttrs()
const instance = getCurrentInstance()

const hasLineNumberClick = computed(() =>
  props.onLineNumberClick != null || instance?.vnode.props?.onLineNumberClick != null,
)

const endContentFn = computed<(() => VNodeChild) | undefined>(() =>
  slots.endContent != null ? () => slots.endContent!() : undefined,
)

const annotateFn = computed<((lineRef: CodeDiffLineRef) => VNodeChild) | undefined>(() => {
  if (props.renderLineAnnotation != null)
    return props.renderLineAnnotation
  if (slots.renderLineAnnotation != null)
    return (lineRef: CodeDiffLineRef) => slots.renderLineAnnotation!(lineRef)
  return undefined
})

const innerProps = computed(() => ({
  source: props.source,
  viewMode: props.viewMode,
  language: props.language,
  codeLanguages: props.codeLanguages,
  hasLineNumbers: props.hasLineNumbers,
  isWrapped: props.isWrapped,
  changeIndicator: props.changeIndicator,
  inlineHighlight: props.inlineHighlight,
  hasChangeBackground: props.hasChangeBackground,
  collapsible: props.collapsible,
  endContent: props.endContent,
  maxHeight: props.maxHeight,
  hasLineNumberClick: hasLineNumberClick.value,
  endContentFn: endContentFn.value,
  annotateFn: annotateFn.value,
}))

function relayLineNumberClick(lineRef: CodeDiffLineRef, event: MouseEvent): void {
  if (props.onLineNumberClick != null) {
    props.onLineNumberClick(lineRef, event)
    return
  }
  emit('lineNumberClick', lineRef, event)
}
</script>

<template>
  <SyntaxTheme v-if="syntaxTheme != null" :theme="syntaxTheme">
    <CodeDiffInner v-bind="{ ...attrs, ...innerProps }" @line-number-click="relayLineNumberClick" />
  </SyntaxTheme>
  <CodeDiffInner v-else v-bind="{ ...attrs, ...innerProps }" @line-number-click="relayLineNumberClick" />
</template>
