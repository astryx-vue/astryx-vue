<script setup lang="ts">
import type { CSSProperties } from 'vue'
import type { ThemeProps } from './types.js'
import { computed, inject, provide, useAttrs, useTemplateRef, watch } from 'vue'
import { syntaxThemeKey } from '../Code/syntaxContext.js'
import { devWarn } from '../composables/useDevWarning.js'
import { reducedMotionMarkProps, themeReducesMotionKey } from '../motion/reducedMotionMark.js'
import { systemSchemeKey, themeContextKey, themeNestingKey } from './context.js'
import { isDefinedTheme, neutralTheme } from './defineTheme.js'
import { resolveKnobs } from './motionKnobs.js'
import { setsCoreColors } from './ownColors.js'
import { useRootScheme } from './rootScheme.js'
import { ThemeStyle } from './themeStyleTag.js'
import { useThemeRootSync } from './useThemeRootSync.js'
import '../../styles/theme.css'

defineOptions({ name: 'AstryxTheme', inheritAttrs: false })

const props = withDefaults(defineProps<ThemeProps>(), {
  mode: 'system',
})

const attrs = useAttrs()
const root = useTemplateRef<HTMLElement>('root')
const isNested = inject(themeNestingKey, false)

const parentSyntax = inject(syntaxThemeKey, null)
const parent = inject(themeContextKey, null)

// A value that is not a defined theme applies no theme of its own. The subtree
// keeps the theme around it, or Neutral's defaults at the root, and still takes
// this Theme's mode.
const ownTheme = computed(() => isDefinedTheme(props.theme) ? props.theme : null)
const applied = computed(() => ownTheme.value ?? parent?.value.theme ?? null)
const appliedName = computed(() => applied.value?.name ?? null)

function describeValue(value: unknown): string {
  if (typeof value === 'string')
    return `the string "${value}"`
  if (value === null)
    return 'null'
  if (typeof value === 'object')
    return 'an object that defineTheme() did not make'
  return `a value of type ${typeof value}`
}

watch(ownTheme, (theme) => {
  if (theme !== null)
    return
  const value: unknown = props.theme
  const fix = value === 'light' || value === 'dark' || value === 'system'
    ? `To set the color mode, use mode="${value}".`
    : 'Pass a theme from defineTheme() or a theme package.'
  devWarn('Theme', `\`theme\` takes a theme from defineTheme(), but got ${describeValue(value)}. ${fix} Until then, this Theme applies no theme of its own.`)
}, { immediate: true })

provide(themeNestingKey, true)
provide(themeContextKey, computed(() => ({
  theme: applied.value ?? neutralTheme,
  mode: props.mode,
})))
// An outer theme's syntax palette stops at a theme that sets Core color
// tokens: code inside takes this theme's own palette, or Core's (ownColors.ts).
const syntax = computed(() => {
  const theme = ownTheme.value
  if (theme?.syntax)
    return theme.syntax
  if (theme && setsCoreColors(theme.tokens, theme.adaptationRules))
    return null
  return parentSyntax?.value ?? null
})
if (parentSyntax || ownTheme.value?.syntax)
  provide(syntaxThemeKey, syntax)

// A theme with `motion.reducedMotion: 'always'` marks its root, and the root
// theme marks `<html>`, so layers teleported outside the wrapper follow. Code
// that holds no element reads the same answer through the injection; a nested
// theme keeps an ancestor's `'always'`, since nothing lifts Reduce Motion.
const reducesMotion = computed(() => resolveKnobs(applied.value?.axes?.motion).reducedMotion === 'always')
const inheritsReducedMotion = inject(themeReducesMotionKey, null)
provide(themeReducesMotionKey, computed(() => reducesMotion.value || inheritsReducedMotion?.value === true))

// A system Theme takes the scheme around it: the page root's, or a system
// Theme's above it. Under a Theme that forces light or dark it declares
// `light dark`, which follows the reader's preference again.
const parentForces = computed(() => parent?.value.mode === 'light' || parent?.value.mode === 'dark')
const aroundScheme = inject(systemSchemeKey, null)
provide(systemSchemeKey, computed(() => parentForces.value ? 'preference' : aroundScheme?.value ?? 'root'))

const forcesScheme = computed(() => props.mode === 'light' || props.mode === 'dark')
const pageScheme = useRootScheme(() => !isNested && !forcesScheme.value)

useThemeRootSync(
  isNested,
  () => appliedName.value,
  () => props.mode,
  () => reducesMotion.value,
  () => pageScheme.value,
)

const rootStyle = computed<CSSProperties>(() => {
  if (props.mode === 'dark')
    return { colorScheme: 'dark' }
  if (props.mode === 'light')
    return { colorScheme: 'light' }
  return parentForces.value ? { colorScheme: 'light dark' } : {}
})

defineExpose({ element: root })
</script>

<template>
  <div
    ref="root"
    class="astryx-theme"
    :class="attrs.class"
    :data-astryx-theme="appliedName ?? undefined"
    :data-astryx-color-mode="mode === 'system' ? undefined : mode"
    v-bind="reducedMotionMarkProps(reducesMotion)"
    :style="[rootStyle, attrs.style as CSSProperties]"
  >
    <ThemeStyle v-if="ownTheme?.css" :css="ownTheme.css" />
    <slot />
  </div>
</template>
