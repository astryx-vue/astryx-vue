<script setup lang="ts">
import { Button } from '@astryx-vue/core/Button'
import { Card } from '@astryx-vue/core/Card'
import { useCollapsible } from '@astryx-vue/core/Collapsible'
import { Drawer, DrawerHeader } from '@astryx-vue/core/Drawer'
import { Layout, LayoutContent } from '@astryx-vue/core/Layout'
import { VStack } from '@astryx-vue/core/Stack'
import { Switch } from '@astryx-vue/core/Switch'
import { Text } from '@astryx-vue/core/Text'
import { shallowRef } from 'vue'

const { isOpen, setIsOpen, triggerProps, regionProps } = useCollapsible({
  isCollapsible: { defaultIsOpen: false },
})
const isLateOnly = shallowRef(false)
const isMineOnly = shallowRef(true)
</script>

<template>
  <Card :width="360" max-width="100%" :padding="4">
    <VStack :gap="3">
      <Text type="body" weight="bold">
        Open orders
      </Text>
      <!-- triggerProps 带上点击、aria-expanded 和 aria-controls -->
      <Button label="Filters" variant="secondary" v-bind="triggerProps" />
      <!-- regionProps 把按钮指向的 id 交给抽屉 -->
      <Drawer v-bind="regionProps" label="Filters" :is-open="isOpen" @open-change="setIsOpen">
        <Layout>
          <template #header>
            <DrawerHeader title="Filters" @open-change="setIsOpen" />
          </template>
          <LayoutContent>
            <VStack :gap="3">
              <Switch v-model="isLateOnly" label="Only late orders" />
              <Switch v-model="isMineOnly" label="Only my orders" />
            </VStack>
          </LayoutContent>
        </Layout>
      </Drawer>
    </VStack>
  </Card>
</template>
