---
title: IconNext
---

# IconNext

An experimental successor to core [Icon](/en/components/icon). Given a name or an SVG component, it renders exactly what Icon renders. It also draws topoicon glyphs, an icon format stored as shape topology: one glyph renders outline, filled or duotone, at any size and on a pixel grid, and its outline and duotone at every weight, with no separate file per variant.

<script setup lang="ts">
import { labIconNext, labIconNextPixelGrid, labIconNextVariants } from '../../../../components/lab-demos'
</script>

<ClientOnly><DemoExample :demo="labIconNext" description="One bell glyph at weights 300 to 700." locale="en" title="Weight" /></ClientOnly>

<ClientOnly><DemoExample :demo="labIconNextVariants" description="The same glyphs drawn outline, filled and duotone." locale="en" title="Variants" /></ClientOnly>

<ClientOnly><DemoExample :demo="labIconNextPixelGrid" description="The house glyph drawn smooth, then on 24, 16, 12 and 8 cell pixel grids." locale="en" title="Pixel grid" /></ClientOnly>

## Import

```ts
import { IconNext, topoiconStarterGlyphs } from '@astryx-vue/lab'
```

```vue
<template>
  <IconNext :icon="topoiconStarterGlyphs.bell" :weight="600" variant="filled" size="lg" />
  <IconNext icon="close" />
</template>
```

## Glyph data

- `topoiconGlyphs(modelBytes)`: reads a packed topoicon model (`Uint8Array`) into glyphs by icon name. Each glyph decodes the first time it is read.
- `topoiconStarterGlyphs`: 26 demo glyphs (bell, house, search, settings, mail, heart and more) from Lucide, with outline, filled and duotone variants. They are demo data, not a full icon set.
- `isTopoiconGlyph(value)`: whether a value is a topoicon glyph.
- `topoiconStandardSet`, `topoiconMonoSet`: the two icon sets. A set decides how axes such as weight and pixel grid change a glyph. The standard set takes weights 300, 400, 500, 600 and 700; the mono set takes any value from 100 to 900.
- `defineTopoiconSet(spec)`, `withTopoiconAxis(set, name, axis)`: declare your own set, or swap one axis of a set. A theme that wants lighter or heavier icons uses the second.

## Props

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| `icon` | `IconName \| NamespacedIconName \| Component \| TopoiconGlyph` | — | What to draw. A semantic name, a namespaced name or an SVG component renders exactly as in Icon. A topoicon glyph is drawn from its topology and follows `weight`, `variant`, `pixelGrid` and `size`. |
| `name` | `string` | — | A direct Iconify name, as in Icon. |
| `variant` | `IconVariant \| 'outline' \| 'filled' \| 'duotone'` | `'outline'` | For a name: the theme's alternate artwork, as in Icon. For a glyph: the glyph variant. A variant the glyph does not ship draws its outline (or its first variant), with the same axes. |
| `weight` | `number` | `500` | Glyph only. Stroke weight, a value of the set's weight axis. Counters and gaps never close. |
| `pixelGrid` | `0 \| 8 \| 10 \| 12 \| 16 \| 24` | `0` | Glyph only. Draws the glyph on square cells across the frame. `0` draws it smooth. |
| `set` | `TopoiconSet` | `topoiconStandardSet` | Glyph only. The icon set that owns the axes. |
| `axes` | `Record<string, number>` | — | Glyph only. Values of the glyph's own axes, such as a battery `level`. Axes the glyph does not declare are ignored. |
| `color` | `IconColor` | `'inherit'` | Colour role, as in Icon. Glyphs paint with `currentColor`; a duotone glyph washes its counters with `--icon-wash` (`currentColor` by default) at 45% opacity. |
| `size` | `'xsm' \| 'sm' \| 'md' \| 'lg'` | The owning component's size, else `'md'` | Size, as in Icon. For a glyph with an explicit size, the drawing is made for that pixel size: it grows into the frame and lands on whole pixels. |
| `label` | `string` | — | Accessible name, as in Icon; omit it for a decorative icon. A glyph given `axes` is named by its value wording (for example "Battery 60%") unless `label` is set; `label=""` keeps it decorative. |

## Slots and exposed

The default slot, and the exposed `element` (the icon box) and `svg` (the `<svg>` inside), work as in Icon.

## Usage notes

- Keep glyph objects at module scope and call `topoiconGlyphs()` once per model, so each render reuses the cached drawing. Do not call it inside a component render; that parses the model again.
- Set `--icon-wash` in CSS to colour the second tone of duotone glyphs; no new render is needed.
- The theme target is the same as Icon: `astryx-icon`.

The built-in demo glyphs come from [Lucide](https://lucide.dev) (ISC License). The notice ships with the package in `LICENSE-lucide`.
