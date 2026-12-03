English | [简体中文](./README.zh-CN.md)

# astryx-vue

Unofficial Vue 3 port of Astryx — components, themes, and an agent-friendly CLI.

[![GitHub](https://img.shields.io/badge/GitHub-astryx--vue%2Fastryx--vue-181717?logo=github)](https://github.com/astryx-vue/astryx-vue)
[![npm @astryx-vue/core](https://img.shields.io/npm/v/@astryx-vue/core?label=%40astryx-vue%2Fcore)](https://www.npmjs.com/package/@astryx-vue/core)
[![npm @astryx-vue/themes](https://img.shields.io/npm/v/@astryx-vue/themes?label=%40astryx-vue%2Fthemes)](https://www.npmjs.com/package/@astryx-vue/themes)
[![npm @astryx-vue/cli](https://img.shields.io/npm/v/@astryx-vue/cli?label=%40astryx-vue%2Fcli)](https://www.npmjs.com/package/@astryx-vue/cli)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](./LICENSE)

> Not affiliated with, endorsed by, or supported by Meta. The original Astryx is at <https://github.com/meta/astryx>.

## Install

```sh
pnpm add @astryx-vue/core @astryx-vue/themes
```

The only peer dependency is `vue` `^3.5.0`. npm and yarn use the same package names.

## Quick start

Import one theme at the app entry. Neutral also applies on `:root`, and it brings Figtree and JetBrains Mono.

```ts
import '@astryx-vue/themes/neutral.css'
```

Import each component from its own subpath. That entry loads the matching structural styles. StyleX and UnoCSS are not required.

```vue
<script setup lang="ts">
import { Button } from '@astryx-vue/core/Button'
</script>

<template>
  <Button label="Get started" />
</template>
```

## Packages

| Package | What it is |
| --- | --- |
| [`@astryx-vue/core`](./packages/core) | Vue components, composables, and structural styles |
| [`@astryx-vue/themes`](./packages/themes) | One theme package: Neutral, Butter, Chocolate, Gothic, Matcha, Stone, and Y2K |
| [`@astryx-vue/cli`](./packages/cli) | `astryx-vue` — component docs, search, and agent context. Not Meta's `astryx` |
| [`@astryx-vue/richtext`](./packages/richtext) | Rich text editor and viewer on Lexical, with Markdown import and export |
| [`@astryx-vue/charts`](./packages/charts) | Charts: d3 does the math, Vue renders SVG |
| [`@astryx-vue/lab`](./packages/lab) | Experimental components; the API may change between minor releases. |

`core`, `themes`, and `richtext` publish together under one version. `cli` and `charts` version on their own. `lab` versions on its own too. Every package publishes to the `latest` tag.

## CLI

Install the CLI as a dev dependency. The package declares a `bin`, so the command lands on `node_modules/.bin`:

```sh
pnpm add -D @astryx-vue/cli
pnpm exec astryx-vue component Button
npx astryx-vue search dialog
```

Then run `init` once, before you write UI. It asks no questions, prints the setup steps (packages, theme, locale), and saves the astryx-vue guide to `AGENTS.md`/`CLAUDE.md`, so you and your agents look components up instead of guessing:

```sh
pnpm exec astryx-vue init   # or: npx astryx-vue init
```

Without installing it, run `npx @astryx-vue/cli …`; the scope is required, because the bare `astryx-vue` name on npm is not this package.

```sh
pnpm exec astryx-vue build "login page with SSO"
pnpm exec astryx-vue template login-card ./src/pages
pnpm exec astryx-vue manifest --json
pnpm exec astryx-vue init --features agents
```

`init --features agents` refreshes only the managed block in `AGENTS.md`. Text outside the markers stays. The guide is [CLI](https://astryx-vue.pages.dev/en/guide/cli).

## Resources

- Docs: <https://astryx-vue.pages.dev> (English: <https://astryx-vue.pages.dev/en/>)
- Playground: <https://astryx-vue.pages.dev/playground/> (English: <https://astryx-vue.pages.dev/en/playground/>)
- Components: <https://astryx-vue.pages.dev/en/components/>
- Themes: <https://astryx-vue.pages.dev/en/themes/>

## Development

Node.js 22.18+ and pnpm 11.21+.

```sh
pnpm install
pnpm dev      # docs site
pnpm check    # lint, typecheck, test, and build
```

Release steps are in [RELEASING.md](./RELEASING.md).

## License

[MIT](./LICENSE). Astryx is copyright Meta Platforms, Inc. This repository is an unofficial port of that design and is not affiliated with or endorsed by Meta.
