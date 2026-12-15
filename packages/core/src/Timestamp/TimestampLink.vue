<script setup lang="ts">
import type { LinkRoot } from '../Link/types.js'
import { computed, toRaw } from 'vue'
import { linkRel } from '../Link/linkRel.js'
import { useLinkComponent } from '../LinkProvider/context.js'

/**
 * 时间戳外面那层链接：有安全的 `href` 时用共用的链接组件（`as`，其次 LinkProvider 给的，最后 `<a>`）
 * 包住时间，链接拿 Tab 停靠点并当悬停卡片的触发器；没有 `href` 时原样输出时间。
 */
defineOptions({ name: 'AstryxTimestampLink' })

const props = defineProps<{
  /** 已经过导航规则检查的地址；没有就不渲染链接。 */
  href?: string
  as?: LinkRoot
  target?: string
  rel?: string
}>()

const linkComponent = useLinkComponent()
const customLink = computed(() => props.as ?? linkComponent.value)
const root = computed(() => customLink.value == null ? 'a' : toRaw(customLink.value))
</script>

<template>
  <component
    :is="root"
    v-if="href != null"
    class="astryx-timestamp__link"
    :href="href"
    :to="customLink == null ? undefined : href"
    :target="target"
    :rel="linkRel(target, rel)"
  >
    <slot />
  </component>
  <slot v-else />
</template>
