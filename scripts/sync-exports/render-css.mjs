// 生成样式汇总 `packages/core/styles.css` 和每套主题的入口 `packages/themes/<name>.css`。
import { existsSync, readdirSync, statSync } from 'node:fs'
import { join } from 'node:path'
import { MEDIA_SCHEME_FILE, renderThemeMediaScheme, THEME_SHARED_FILES, themeSources } from './render-media-scheme.mjs'
import { compareName } from './source-layout.mjs'

const CSS_BANNER = '/* 这个文件由 `pnpm sync` 生成，不要手改。 */\n'

// 各主题入口都先引入两份共用样式：fonts.css 是字体，data.css 是数据可视化配色的默认值。
// 数据配色只在 :root 声明一次，主题只写自己改动的那几档，嵌套主题不会把外层的改动盖回默认值。
// 以后新增主题时，生成的入口同样加上这两行。
const THEME_SHARED_IMPORTS = THEME_SHARED_FILES.map(file => `@import './${file}';`)

// 这些样式只由用到它们的组件单文件直接引入，不汇总进 styles.css，保持已发布的 styles.css 内容不变。
// 目录里其它 css（包括新加的）都会自动汇总。
// scrollbars.css 只在 ScrollbarsProvider 里引入，不汇总进 styles.css，
// 免得没开自绘滚动条的用户也带上 overlayscrollbars 的样式。
const STYLE_FILE_OMISSIONS = new Set([
  'calendar.css',
  'date-input.css',
  'input-group.css',
  'number-input.css',
  'pagination.css',
  'scrollbars.css',
  'selector.css',
  'visually-hidden-utility.css',
])

function compareCssFile(a, b) {
  const aStem = a.replace(/\.css$/, '')
  const bStem = b.replace(/\.css$/, '')
  return compareName(aStem, bStem) || compareName(a, b)
}

/** 目录里要汇总的 css 文件名，排好序；`generated` 是这次同步才会写出的文件，提前算进来。 */
function cssFiles(dir, omissions, generated = []) {
  if (!existsSync(dir))
    return []
  const names = new Set([...readdirSync(dir).filter(name => name.endsWith('.css')), ...generated])
  return [...names]
    .filter(name => !omissions.has(name))
    .sort(compareCssFile)
}

function renderCss(files, specifierPrefix, prelude = []) {
  const imports = [...prelude, ...files.map(name => `@import '${specifierPrefix}${name}';`)]
  return `${CSS_BANNER}${imports.join('\n')}\n`
}

function themeStylesheetDirs(rootDir) {
  const themesDir = join(rootDir, 'packages/themes')
  if (!existsSync(themesDir))
    return []
  return readdirSync(themesDir)
    .filter(name => statSync(join(themesDir, name)).isDirectory())
    .filter(name => readdirSync(join(themesDir, name)).some(entry => entry.endsWith('.css')))
    .sort(compareName)
}

/** `packages/core/styles.css` 的路径和内容。 */
export function renderCoreStyles(rootDir) {
  return [
    join(rootDir, 'packages/core/styles.css'),
    renderCss(cssFiles(join(rootDir, 'packages/core/styles'), STYLE_FILE_OMISSIONS), './styles/'),
  ]
}

/**
 * 每套主题生成的 `[路径, 内容]`，按主题名排序：入口 `packages/themes/<name>.css`，
 * 以及媒体表面重新声明配色 token 的 `packages/themes/<name>/media-scheme.css`。
 */
export function renderThemeEntries(rootDir) {
  return themeStylesheetDirs(rootDir).flatMap((name) => {
    const dir = join(rootDir, 'packages/themes', name)
    const files = cssFiles(dir, new Set(), [MEDIA_SCHEME_FILE])
    return [
      [join(rootDir, 'packages/themes', `${name}.css`), renderCss(files, `./${name}/`, THEME_SHARED_IMPORTS)],
      [join(dir, MEDIA_SCHEME_FILE), renderThemeMediaScheme(themeSources(rootDir, name, files))],
    ]
  })
}
