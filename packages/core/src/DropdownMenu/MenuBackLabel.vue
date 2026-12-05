<script setup lang="ts">
import { computed } from 'vue'
import { CUT_TEXT_PAGE_ALIGN_CLASS, cutTextDirection } from '../utils/textDirection.js'
import { useDropdownMenuMessages } from './useDropdownMenuMessages.js'
import '../../styles/cut-text.css'
import '../../styles/dropdown-menu.css'

/**
 * 抽屉视图返回行的文字「返回到 <上一级>」。整段文字按自己的方向排，混排的文字跟页面；
 * 上一级的名字放在单独隔离的 span 里，阿拉伯文、希伯来文标题里的标点和数字保持它在
 * 触发行上的顺序。一行放不下时以省略号截断，和字符串行标签一样。
 */
defineOptions({ name: 'AstryxMenuBackLabel' })

const props = defineProps<{
  /** 上一级菜单的名字；没有时只显示「返回」。 */
  parent?: string
}>()

const messages = useDropdownMenuMessages()

// 名字经这个占位符放进翻译好的句子，才能单独隔离。
const PARENT_SLOT = '\u0000'

const parts = computed(() => {
  const parent = props.parent
  if (parent == null || parent === '')
    return null
  const template = messages.value.dropdownMenu.backTo(PARENT_SLOT)
  if (!template.includes(PARENT_SLOT))
    return null
  const [before = '', after = ''] = template.split(PARENT_SLOT)
  return {
    after,
    before,
    dir: cutTextDirection(before + parent + after),
    parentDir: cutTextDirection(parent),
  }
})

const text = computed(() => {
  const parent = props.parent
  return parent != null && parent !== ''
    ? messages.value.dropdownMenu.backTo(parent)
    : messages.value.dropdownMenu.back
})
</script>

<template>
  <span
    v-if="parts"
    class="astryx-dropdown-menu-back-label"
    :class="parts.dir != null ? CUT_TEXT_PAGE_ALIGN_CLASS : undefined"
    :dir="parts.dir"
  >{{ parts.before }}<span class="astryx-dropdown-menu-back-parent" :dir="parts.parentDir">{{ parent }}</span>{{ parts.after }}</span>
  <template v-else>
    {{ text }}
  </template>
</template>
