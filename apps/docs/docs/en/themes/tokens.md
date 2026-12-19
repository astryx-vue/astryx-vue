---
title: Design tokens
---

# Design tokens

A design token is a decision the system can reuse: a color, a space step, a radius, a duration. Components read tokens instead of hard-coding those numbers. Changing theme means changing the numbers.

astryx-vue follows upstream Astryx `tokens.stylex.ts` and `dataTokens.stylex.ts`. The public form is a CSS variable, not a StyleX object. Names and values match upstream, with one difference: every semantic token here has an `--astryx-` prefix, so upstream's `--spacing-4` is `--astryx-spacing-4` here. The prefix stays because existing custom themes already use these names. `defineTheme()` accepts either spelling. Color tokens use `light-dark()` so both schemes live in one declaration.

Where a value comes from:

1. If Neutral overrides it, that override is used.
2. If Neutral does not override it, the upstream default is used.
3. If a component theme file declares the same name again, the later declaration wins. Style extensions should target the semantic layer.

The token name is the stable interface. The current Neutral values live in `packages/themes/neutral/base.css` and `packages/themes/neutral/data.css`, while the Core chart defaults live in `packages/themes/data.css`. The swatches and bars in these docs are parsed from Neutral's files. There is no second list to keep in sync.

| Page | Variables |
| --- | --- |
| [Color](/en/guide/color) | `--astryx-color-*`, including `--astryx-color-data-*` for chart categories and sequential ramps |
| [Typography](/en/guide/typography) | `--astryx-font-*`, `--astryx-text-*` |
| [Motion](/en/guide/motion) | `--astryx-duration-*`, `--astryx-ease-*`, and the shared keyframes |
| [Space, radius, shadow](/en/guide/scale) | `--astryx-spacing-*`, `--astryx-size-*`, `--astryx-radius-*`, `--astryx-shadow-*`, border and focus |

Outside a component, reference `var(--astryx-color-text-primary)`. Naming and cascade layers are in [CSS variables](/en/guide/css-variables).
