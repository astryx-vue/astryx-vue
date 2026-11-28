<script setup lang="ts">
import { Icon } from '@astryx-vue/core/Icon'
import { List, ListItem } from '@astryx-vue/core/List'
import { NavigationScreen, NavigationStack, useNavigationStack } from '@astryx-vue/lab'
import { defineComponent, h, ref } from 'vue'

const sections: Record<string, readonly string[]> = {
  'Settings': ['General', 'Accessibility', 'Privacy & Security', 'Display'],
  'General': ['About', 'Software Update', 'Storage', 'Language & Region'],
  'Accessibility': ['Motion', 'Display & Text Size', 'Touch', 'Spoken Content'],
  'Privacy & Security': ['Location Services', 'Tracking', 'Camera', 'Photos'],
  'Display': ['Brightness', 'Text Size', 'Night Shift'],
}

// 一屏里的列表：点一行用 useNavigationStack 推入下一屏，退出后焦点回到这一行；最里层给一个回到首屏的「Done」。
const Rows = defineComponent({
  props: { title: { type: String, required: true } },
  setup(props) {
    const nav = useNavigationStack<string>()
    return () => {
      const rows = sections[props.title] ?? []
      return h(List, null, () => rows.length > 0
        ? rows.map(row => h(ListItem, { key: row, label: row, onClick: () => nav.push(row) }, {
            endContent: () => h(Icon, { icon: 'chevronRight', color: 'secondary', class: 'navigation-stack-demo__chevron' }),
          }))
        : [
            h(ListItem, { key: 'empty', label: `${props.title} has nothing deeper.` }),
            h(ListItem, { key: 'done', label: 'Done', onClick: () => nav.popToRoot() }),
          ])
    }
  },
})

const path = ref<string[]>([])
</script>

<template>
  <div class="navigation-stack-demo">
    <NavigationStack v-model:path="path" label="Settings" :get-key="(entry: string) => entry">
      <template #root>
        <NavigationScreen title="Settings">
          <Rows title="Settings" />
        </NavigationScreen>
      </template>
      <template #screen="{ entry }">
        <NavigationScreen :title="entry">
          <Rows :title="entry" />
        </NavigationScreen>
      </template>
    </NavigationStack>
  </div>
</template>

<style scoped>
.navigation-stack-demo {
  width: 375px;
  max-width: 100%;
  height: 560px;
  overflow: hidden;
  border: 1px solid var(--astryx-color-border);
  border-radius: 24px;
}

.navigation-stack-demo :deep(.navigation-stack-demo__chevron:dir(rtl)) {
  transform: scaleX(-1);
}
</style>
