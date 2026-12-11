// 生成每套主题的 `packages/themes/<name>/media-scheme.css`：媒体表面（MediaTheme）重新声明
// 主题根上依赖配色的 token，打包器把 `light-dark()` 降级以后，表面仍按自己的配色取值。
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { collectTheme, LAYERS } from './media-scheme/collect.mjs'
import { planSurfaceTokens } from './media-scheme/plan.mjs'

export const MEDIA_SCHEME_FILE = 'media-scheme.css'

/** 每套主题入口在主题文件之前引入的共用样式，顺序和入口一致。 */
export const THEME_SHARED_FILES = ['fonts.css', 'data.css']

/** core 里给媒体表面声明 token 的样式表。 */
const SURFACE_SOURCE_FILES = ['packages/core/styles/media-theme.css']

const SIDES = ['dark', 'light']

const HEADER = `/* 这个文件由 \`pnpm sync\` 生成，不要手改。 */
/*
 * 媒体表面重新声明主题根上依赖配色的 token。
 *
 * 面向旧浏览器的打包器（例如开了 lightningcss 的 Vite）会把 \`light-dark()\` 降级成 \`var()\` 开关，
 * 而自定义属性在声明它的元素上解析 \`var()\`：主题根按页面的配色定死了这些 token，
 * 深色页面里的浅色表面（或反过来）就会继承错的颜色。表面把它们原样再声明一遍，
 * 开关就改在表面上解析。不降级时两种写法算出的颜色相同。
 *
 * 表面自己声明的 token（core 的 media-theme.css）不在这里；重新声明的值引用它们时，
 * 换成主题根上的值，和不降级时表面继承到的一样。
 */
`

/**
 * 表面规则的选择器。每个锚点各写一条：表面在这套主题里，且锚点和表面之间没有
 * 别的主题包装元素。`:root` 锚点（Neutral 兼任页面默认主题）在任何别的主题里都不生效。
 */
export function surfaceSelectors(name, anchors) {
  const own = `[data-astryx-theme='${name}']`
  const foreign = `[data-astryx-theme]:not(${own})`
  return anchors.flatMap(anchor => SIDES.map((side) => {
    const surface = `[data-astryx-media='${side}']`
    return anchor === ':root'
      ? `:where(:root) ${surface}:not(:where(${foreign} *))`
      : `${anchor} ${surface}:not(:where(${anchor} ${foreign} *))`
  }))
}

/** 由 collectTheme 和 planSurfaceTokens 的结果写出整份样式表。 */
export function renderMediaSchemeCss({ name, anchors, redeclared, skipped }) {
  const lines = [HEADER.trimEnd()]
  if (skipped.size > 0) {
    lines.push(
      '/*',
      ' * 下面这些 token 依赖配色，但引用了表面自己声明、主题却没声明的 token，算不出根上的值，',
      ' * 所以不重新声明；降级后它们仍取页面的配色：',
      ...[...skipped].map(([token, missing]) => ` * - ${token}（引用 ${missing}）`),
      ' */',
    )
  }
  lines.push(`@layer ${LAYERS.join(', ')};`, '')
  if (redeclared.size === 0 || anchors.length === 0) {
    lines.push('/* 这套主题的根上没有需要重新声明的 token。 */')
    return `${lines.join('\n')}\n`
  }
  const selectors = surfaceSelectors(name, anchors)
  lines.push('@layer astryx.tokens {')
  lines.push(`${selectors.map(selector => `  ${selector}`).join(',\n')} {`)
  for (const [token, value] of redeclared)
    lines.push(`    ${token}: ${value};`)
  lines.push('  }', '}')
  return `${lines.join('\n')}\n`
}

/** 一套主题的全部输入，按样式表引入顺序；`themeFiles` 是主题目录下排好序的文件名。 */
export function themeSources(rootDir, name, themeFiles) {
  const themesDir = join(rootDir, 'packages/themes')
  const read = file => readFileSync(file, 'utf8')
  return {
    name,
    sources: [
      ...THEME_SHARED_FILES.map(file => ({ file, css: read(join(themesDir, file)), own: false })),
      ...themeFiles
        .filter(file => file !== MEDIA_SCHEME_FILE)
        .map(file => ({ file: `${name}/${file}`, css: read(join(themesDir, name, file)), own: true })),
    ],
    surfaceSources: SURFACE_SOURCE_FILES.map(file => ({ file, css: read(join(rootDir, file)) })),
  }
}

/** 一套主题生成的 media-scheme.css 内容。 */
export function renderThemeMediaScheme(input) {
  const collected = collectTheme(input)
  const plan = planSurfaceTokens(collected)
  return renderMediaSchemeCss({ name: input.name, anchors: collected.anchors, ...plan })
}
