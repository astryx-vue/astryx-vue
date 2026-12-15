---
title: IconNext
---

# IconNext

core [Icon](/components/icon) 的实验版。传名字或 SVG 组件时，它和 Icon 画出来的完全一样；另外它还能画 topoicon 图形。topoicon 是一种按“形状结构”存下来的图标格式：同一个图形可以画成线框、填充或双色，可以换任意尺寸、放到像素格上，线框和双色还能换粗细，不用给每种样子单独准备一份文件。

<script setup lang="ts">
import { labIconNext, labIconNextPixelGrid, labIconNextVariants } from '../../../../components/lab-demos'
</script>

<ClientOnly><DemoExample :demo="labIconNext" description="同一个铃铛图形，粗细从 300 到 700。" locale="zh" title="粗细" /></ClientOnly>

<ClientOnly><DemoExample :demo="labIconNextVariants" description="同一组图形分别画成线框、填充和双色。" locale="zh" title="变体" /></ClientOnly>

<ClientOnly><DemoExample :demo="labIconNextPixelGrid" description="房子图形先平滑地画，再依次放到 24、16、12、8 格的像素格上。" locale="zh" title="像素格" /></ClientOnly>

## 导入

```ts
import { IconNext, topoiconStarterGlyphs } from '@astryx-vue/lab'
```

```vue
<template>
  <IconNext :icon="topoiconStarterGlyphs.bell" :weight="600" variant="filled" size="lg" />
  <IconNext icon="close" />
</template>
```

## 图形数据

- `topoiconGlyphs(modelBytes)`：把一份打包好的 topoicon 模型（`Uint8Array`）读成“图标名 → 图形”的对象。每个图形第一次被读到时才解码。
- `topoiconStarterGlyphs`：内置的 26 个演示图形（bell、house、search、settings、mail、heart 等），取自 Lucide 图标，带线框、填充和双色三种变体。它只是演示数据，不是完整的图标库。
- `isTopoiconGlyph(value)`：判断一个值是不是 topoicon 图形。
- `topoiconStandardSet`、`topoiconMonoSet`：两套图标集。图标集决定“粗细”“像素格”这些轴怎么作用到图形上：标准集的粗细取 300、400、500、600、700；mono 集取 100 到 900 之间的任意值。
- `defineTopoiconSet(spec)`、`withTopoiconAxis(set, name, axis)`：自己定义图标集，或者在现有图标集上换掉一根轴。主题想让图标整体更细或更粗时用后者。

## 属性

| 名称 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `icon` | `IconName \| NamespacedIconName \| Component \| TopoiconGlyph` | — | 要画的图标。语义名、带命名空间的名字或 SVG 组件和 Icon 完全一样；topoicon 图形按自己的结构画，并跟随 `weight`、`variant`、`pixelGrid` 和 `size`。 |
| `name` | `string` | — | 直接写 Iconify 名字，和 Icon 一样。 |
| `variant` | `IconVariant \| 'outline' \| 'filled' \| 'duotone'` | `'outline'` | 名字：主题里的替换图稿，和 Icon 一样。图形：图形变体；图形没有这个变体时画它的线框（没有线框就画第一个变体），粗细等轴照样生效。 |
| `weight` | `number` | `500` | 仅图形。笔画粗细，取图标集“粗细”轴上的值。再粗也不会把图形里的空洞和缺口糊上。 |
| `pixelGrid` | `0 \| 8 \| 10 \| 12 \| 16 \| 24` | `0` | 仅图形。把图形画在横竖各若干格的方形像素格上；`0` 表示平滑地画。 |
| `set` | `TopoiconSet` | `topoiconStandardSet` | 仅图形。管这些轴的图标集。 |
| `axes` | `Record<string, number>` | — | 仅图形。图形自带轴的取值，比如电池电量 `level`。图形没声明的轴会被忽略。 |
| `color` | `IconColor` | `'inherit'` | 颜色，和 Icon 一样。图形用 `currentColor` 画；双色图形用 `--icon-wash`（默认 `currentColor`）以 45% 不透明度填空洞。 |
| `size` | `'xsm' \| 'sm' \| 'md' \| 'lg'` | 外层组件给的尺寸，没有就是 `'md'` | 尺寸，和 Icon 一样。图形传了尺寸时，按那个像素尺寸来画：向边框里放大，边缘落在整像素上。 |
| `label` | `string` | — | 无障碍名称，和 Icon 一样；纯装饰的图标不传。图形传了 `axes` 时，没有 `label` 就用它的数值说法（比如“Battery 60%”）当名字；`label=""` 保持纯装饰。 |

## 插槽与暴露

默认插槽和暴露的 `element`（图标外框）、`svg`（里面的 `<svg>`）都和 Icon 一样。

## 用法建议

- 把图形对象放在模块顶层，每份模型只调用一次 `topoiconGlyphs()`，这样每次渲染都能复用缓存好的图形。不要在组件渲染里调用它，那样每次都会重新解析模型。
- 想给双色图形的第二种颜色换色，在 CSS 里设 `--icon-wash` 就行，不用重新渲染。
- 主题挂点和 Icon 相同：`astryx-icon`。

内置演示图形来自 [Lucide](https://lucide.dev)（ISC 许可），许可声明随包附在 `LICENSE-lucide` 里。
