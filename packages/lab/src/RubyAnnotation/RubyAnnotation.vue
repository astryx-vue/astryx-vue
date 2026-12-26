<script setup lang="ts">
import type { RubyAnnotationProps } from './types.js'
import { computed, useAttrs } from 'vue'
import { segmentsToText } from './segments.js'
import '../../styles/ruby-annotation.css'

defineOptions({ name: 'AstryxRubyAnnotation', inheritAttrs: false })

const props = withDefaults(defineProps<RubyAnnotationProps>(), {
  hasReadings: true,
  annotationLang: undefined,
  lang: undefined,
  annotationRatio: undefined,
})

const attrs = useAttrs()

const plainText = computed(() => segmentsToText(props.segments))
const annotationStyle = computed(() =>
  props.annotationRatio != null
    ? { '--_astryx-ruby-ratio': String(props.annotationRatio) }
    : undefined,
)
</script>

<template>
  <span
    v-bind="attrs"
    :lang="lang"
    class="astryx-ruby-annotation"
    :class="attrs.class"
    :data-readings="hasReadings ? 'true' : undefined"
  >
    <template v-if="hasReadings">
      <template v-for="(segment, index) in segments" :key="index">
        <ruby v-if="segment.reading">
          {{ segment.text }}<rp>(</rp><rt
            :lang="annotationLang"
            class="astryx-ruby-annotation-text"
            :style="annotationStyle"
          >{{ segment.reading }}</rt><rp>)</rp>
        </ruby>
        <span v-else>{{ segment.text }}</span>
      </template>
    </template>
    <template v-else>{{ plainText }}</template>
  </span>
</template>
