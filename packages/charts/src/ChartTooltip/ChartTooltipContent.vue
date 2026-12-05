<script setup lang="ts">
import type { TooltipSeriesValue } from '../tooltip.js'
import { HStack, Text, VStack } from '@astryx-vue/core'
import { ChartSwatch } from '../ChartSwatch/index.js'
import { swatchVariantForType } from '../ChartSwatch/swatch.js'
import { useChartMessages } from '../messages.js'
import { resolveValueText } from '../valueText.js'

/**
 * 提示框的默认内容：上面一行是悬停的 x 值，下面每个系列一行。
 * 只有一个系列时省掉系列名——图里只有一个东西，写出来是多余的。
 */
defineOptions({ name: 'AstryxChartTooltipContent' })

defineProps<{
  xValue: unknown
  rows: TooltipSeriesValue[]
}>()

const t = useChartMessages()
/** 空值（null、undefined）读作「无数据」，不再显示成 "null"。 */
function valueText(value: unknown): string {
  return resolveValueText(value, t('@astryx.chart.noData'))
}
</script>

<template>
  <VStack :gap="1">
    <Text
      type="body"
      weight="semibold"
    >
      {{ valueText(xValue) }}
    </Text>
    <Text
      v-if="rows.length === 1"
      type="supporting"
    >
      {{ valueText(rows[0].value) }}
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
          {{ valueText(row.value) }}
        </Text>
      </HStack>
    </VStack>
  </VStack>
</template>
