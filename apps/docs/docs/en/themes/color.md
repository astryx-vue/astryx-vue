---
title: Color
---

# Color

Neutral colors are `--astryx-color-*`. Each one uses `light-dark()` for the light stop and the dark stop. In the grid below, the left chip is light and the right chip is dark. Translucent colors sit on a checkerboard.

The set covers surfaces, text, icons, the info, success, warning, and error statuses, and the blue, cyan, gray, green, orange, pink, purple, red, teal, and yellow groups for background, border, icon, and text. `Badge` variants use those names, for example `variant="blue"`.

## Status colors

Each status (`info`, `success`, `warning`, `error`) has a role for every surface it appears on:

| Variable | Where it goes |
| --- | --- |
| `--astryx-color-<status>` | The strong fill: Badge, StatusDot, progress fills. |
| `--astryx-color-on-<status>` | Text and icons on the strong fill, at 4.5:1 or more. |
| `--astryx-color-<status>-muted` | The pale fill: Banner, field status messages, the chat composer status bar. |
| `--astryx-color-on-<status>-muted` | Text and icons on the pale fill. |
| `--astryx-color-text-<status>` | Status text on the page and on cards, such as a destructive menu item or an over-limit count. |
| `--astryx-color-icon-<status>` | Status icons on the page, such as `Icon color="success"` and Stepper glyphs. Follows the text role. |
| `--astryx-color-border-<status>` | Status borders, such as an input in the error state. Follows the text role. |

Info is its own status, not the accent. To change one status, set its fill; a theme from `defineTheme` works out the content and text roles you leave unset (see [Status colors in a theme](/en/guide/extending-themes#status-colors)).

The defaults live in `@astryx-vue/themes/neutral/base.css`. Code that measures colors, such as a contrast check, can read the same values from `STATUS_COLOR_DEFAULTS` in `@astryx-vue/core/Theme`.

## Borders

| Variable | Where it goes |
| --- | --- |
| `--astryx-color-border` | Hairlines: cards, dividers, list rows. |
| `--astryx-color-border-emphasized` | Stronger dividers and outlines that are not controls. |
| `--astryx-color-border-control` | The resting edge of a form control: text fields, selectors, InputGroup addons, and unchecked checkbox and radio boxes. Neutral uses a softer resting edge (`#d4d4d4` / `#525252`); the other shipped themes keep their own edges, and `defineTheme({ color })` raises generated edges toward 3:1 against the generated surface and page body. When a theme sets `--color-border` without setting or inheriting `--color-border-control` (and the border does not reference `--color-border-control`), `defineTheme()` derives `--astryx-color-border-control: var(--astryx-color-border)`, including inside `adaptations` and `onDark`/`onLight` surfaces. Contrast is judged on each rendered control and state rather than as a universal token guarantee. |

## Chart colors

Chart colors are `--astryx-color-data-*`, 56 of them, with the same names and values as upstream. Categorical colors give one color to each series, for example `--astryx-color-data-categorical-blue`. Sequential ramps run from 5 to 1, 5 darkest and 1 lightest, for example `--astryx-color-data-blue-5`. The neutral reference color (`--astryx-color-data-neutral`) is for labels and reference lines.

Core defaults live once in `@astryx-vue/themes/data.css`, on `:root` (where categorical colors use the same hex in both schemes, and gray plus `--astryx-color-data-neutral` change with the color scheme). Every theme entry imports that file, and the non-Neutral themes do not repeat it. Neutral defines its own complete 56-token palette in `@astryx-vue/themes/neutral/data.css` on `:root` and `[data-astryx-theme='neutral']`, with separate light and dark stops for categorical colors—including brown (`#9e5500` / `#c67e35`) and indigo (`#7b80fa` / `#a8b2ff`). To recolor a series, set only that variable on `:root` or inside a theme, and a nested theme keeps whatever its parent set. Code that paints outside CSS, such as a canvas chart, can read the Core defaults from `DATA_TOKEN_DEFAULTS` in `@astryx-vue/core/Theme`, or call `useTheme().token('--color-data-categorical-blue')`.

Which way a chart gets its colors depends on how its renderer paints. SVG and DOM renderers, such as Recharts or D3 drawing into SVG, can take `var(--astryx-color-data-categorical-blue)` straight in a `fill` or `stroke`, and follow the theme and the color scheme on their own. Canvas ignores a `var()` string, and a configuration-driven renderer such as Vega-Lite reads its config object once at compile time, so both need resolved colors from `useTheme().token(...)` or `tokens`. Resolve them again when the theme or color scheme changes, so a Vega-Lite example compiles again and replaces its view.

<TokenReference locale="en" :headings="false" :sections="['color']" />
