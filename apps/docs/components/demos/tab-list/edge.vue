<script setup lang="ts">
import { Card } from '@astryx-vue/core/Card'
import { Heading } from '@astryx-vue/core/Heading'
import { VStack } from '@astryx-vue/core/Stack'
import { Tab, TabList } from '@astryx-vue/core/TabList'
import { Text } from '@astryx-vue/core/Text'
import { ref } from 'vue'

const outsetValue = ref('activity')
const bleedValue = ref('activity')
</script>

<template>
  <div class="tab-list-preview__stack">
    <Card>
      <VStack :gap="2">
        <Heading :level="4">
          Outset tabs
        </Heading>
        <TabList v-model:value="outsetValue" edge="outset" has-divider>
          <Tab value="activity">
            Activity
          </Tab>
          <Tab value="members">
            Members
          </Tab>
          <Tab value="settings">
            Settings
          </Tab>
        </TabList>
        <Text type="body" color="secondary">
          The first label lines up with the heading and this text.
        </Text>
      </VStack>
    </Card>
    <Card>
      <VStack :gap="2">
        <Heading :level="4">
          Bleed tabs
        </Heading>
        <TabList v-model:value="bleedValue" edge="bleed" has-divider>
          <Tab value="activity">
            Activity
          </Tab>
          <Tab value="members">
            Members
          </Tab>
          <Tab value="settings">
            Settings
          </Tab>
        </TabList>
        <Text type="body" color="secondary">
          The divider also reaches the card's edges.
        </Text>
      </VStack>
    </Card>
  </div>
</template>
