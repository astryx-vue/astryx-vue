<script setup lang="ts">
import type { IconSize, IconSlots, IconVariant } from '@astryx-vue/core'
import type { TopoiconGlyph } from './glyphs.js'
import type { IconNextProps } from './types.js'
import { Icon } from '@astryx-vue/core'
import { computed, useTemplateRef } from 'vue'
import { standard } from '../topoicon/generate/iconSet.js'
import { glyphDrawing } from './glyphDrawing.js'
import { isTopoiconGlyph } from './glyphs.js'

defineOptions({ name: 'AstryxIconNext' })

const props = defineProps<IconNextProps>()
defineSlots<IconSlots>()

/** Glyph geometry is drawn for the pixel size of each Icon size. */
const SIZE_PX: Record<IconSize, number> = { xsm: 12, sm: 16, md: 20, lg: 24 }

const glyph = computed(() => isTopoiconGlyph(props.icon) ? props.icon : undefined)

const drawing = computed(() => {
  const current = glyph.value
  if (current === undefined)
    return undefined
  return glyphDrawing(current, {
    set: props.set ?? standard,
    variant: shippedVariant(current, props.variant ?? 'outline'),
    // An Icon without an explicit size takes its box size from the owning
    // component. Its geometry stays at the 24px drawing, which scales cleanly.
    sizePx: props.size === undefined ? 24 : SIZE_PX[props.size],
    axisValues: { ...props.axes, weight: props.weight, pixelGrid: props.pixelGrid },
  })
})

// A name or component goes to core Icon as is; a glyph goes as its drawing.
const iconValue = computed(() => drawing.value === undefined
  ? props.icon as Exclude<IconNextProps['icon'], TopoiconGlyph>
  : drawing.value.component)
const iconVariant = computed(() => drawing.value === undefined ? props.variant as IconVariant | undefined : undefined)
// A value axis names the icon only when the caller passes its value.
const iconLabel = computed(() => props.label ?? (props.axes === undefined ? undefined : drawing.value?.label))

/**
 * The requested variant when the glyph ships it, else the outline, else the
 * first variant it has. The renderer then applies the axes to that drawing.
 */
function shippedVariant(current: TopoiconGlyph, requested: string): string {
  if (requested in current.variants)
    return requested
  if ('outline' in current.variants)
    return 'outline'
  return Object.keys(current.variants)[0] ?? requested
}

const inner = useTemplateRef<InstanceType<typeof Icon>>('inner')

defineExpose({
  /** The icon's root box. */
  element: computed(() => inner.value?.element ?? null),
  /** The rendered `<svg>`, or `null` when the glyph has none. */
  svg: computed(() => inner.value?.svg ?? null),
})
</script>

<template>
  <Icon
    ref="inner"
    :name="name"
    :icon="iconValue"
    :color="color"
    :size="size"
    :variant="iconVariant"
    :label="iconLabel"
  >
    <template v-if="$slots.default" #default>
      <slot />
    </template>
  </Icon>
</template>
