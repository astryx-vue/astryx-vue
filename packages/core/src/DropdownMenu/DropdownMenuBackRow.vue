<script setup lang="ts">
import { computed } from 'vue'
import Icon from '../Icon/Icon.vue'
import DropdownMenuItem from './DropdownMenuItem.vue'
import MenuBackLabel from './MenuBackLabel.vue'
import { useDropdownMenuMessages } from './useDropdownMenuMessages.js'

/** 抽屉视图最上面那一行「返回到 <上一级>」。箭头按菜单自己的方向翻转。 */
defineOptions({ name: 'AstryxDropdownMenuBackRow' })

const props = defineProps<{ parent?: string }>()
const emit = defineEmits<{ click: [] }>()
const messages = useDropdownMenuMessages()
const label = computed(() => props.parent != null && props.parent !== ''
  ? messages.value.dropdownMenu.backTo(props.parent)
  : messages.value.dropdownMenu.back)
</script>

<template>
  <DropdownMenuItem :has-close-on-select="false" :label="label" @click="emit('click')">
    <template #icon>
      <Icon class="astryx-menu-direction-mirror" color="secondary" icon="chevronLeft" size="sm" />
    </template>
    <template #label>
      <MenuBackLabel :parent="parent" />
    </template>
  </DropdownMenuItem>
</template>
