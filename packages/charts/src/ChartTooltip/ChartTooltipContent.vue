<script setup lang="ts">
import type { TooltipSeriesValue } from '../tooltip.js'
import { HStack, Text, VStack } from '@astryx-vue/core'
import { ChartSwatch } from '../ChartSwatch/index.js'
import { swatchVariantForType } from '../ChartSwatch/swatch.js'

/**
 * 提示框的默认内容：上面一行是悬停的 x 值，下面每个系列一行。
 * 图里只画一个主系列时省掉系列名——只有一个东西，写出来是多余的；
 * 画了不止一个主系列时每行都写系列名，悬停处只算出一行也一样。
 * 文字都是算好的：x 用图表的 `formatXValue`，每行用自己系列的 `formatValue`，空值读作「无数据」。
 */
defineOptions({ name: 'AstryxChartTooltipContent' })

withDefaults(defineProps<{
  xText: string
  rows: TooltipSeriesValue[]
  labelRows?: boolean
}>(), { labelRows: false })
</script>

<template>
  <VStack :gap="1">
    <Text
      type="body"
      weight="semibold"
    >
      {{ xText }}
    </Text>
    <Text
      v-if="rows.length === 1 && !labelRows"
      type="supporting"
    >
      {{ rows[0].formattedValue }}
    </Text>
    <VStack
      v-else
      :gap="1"
    >
      <!-- 文案不保证不重，键里带上序号。 -->
      <HStack
        v-for="(row, index) in rows"
        :key="`${row.key}-${index}`"
        align="center"
        :gap="2"
      >
        <ChartSwatch
          :color="row.color"
          :variant="swatchVariantForType(row.type)"
        />
        <Text type="supporting">
          {{ row.label }}
        </Text>
        <Text
          type="supporting"
          weight="semibold"
        >
          {{ row.formattedValue }}
        </Text>
      </HStack>
    </VStack>
  </VStack>
</template>
