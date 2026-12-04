<script setup lang="ts">
import { provide } from 'vue'
import { buttonTooltipInNameContextKey } from './context.js'

defineOptions({ name: 'AstryxButtonTooltipInName' })

/** 包住名称已经包含提示文字的内部按钮：提示照常显示，不再挂成描述。 */
provide(buttonTooltipInNameContextKey, true)
</script>

<template>
  <slot />
</template>
