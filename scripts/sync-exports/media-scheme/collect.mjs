// 从主题源码里读出主题根上的 token、条件块里改写的 token，以及媒体表面自己声明的 token。
import postcss from 'postcss'

/** 和主题源码第一行的 `@layer` 声明同序；越靠后优先级越高。 */
export const LAYERS = ['astryx.reset', 'astryx.tokens', 'astryx.base', 'astryx.components', 'astryx.overrides']

const MEDIA_ATTRIBUTE = '[data-astryx-media'

function themeAttribute(name) {
  return `[data-astryx-theme='${name}']`
}

/** 把选择器里的双引号统一成单引号、压缩空白，方便逐字比较。 */
function normalizeSelector(selector) {
  return selector.replace(/"/g, '\'').replace(/\s+/g, ' ').trim()
}

/** 规则外层的 `@layer` 名和其它条件（`@media`、`@supports` 等）。 */
function enclosing(rule) {
  let layer = null
  const conditions = []
  for (let parent = rule.parent; parent && parent.type !== 'root'; parent = parent.parent) {
    if (parent.type !== 'atrule')
      continue
    if (parent.name === 'layer')
      layer ??= parent.params.trim()
    else
      conditions.unshift(`@${parent.name} ${parent.params}`)
  }
  return { layer, conditions }
}

function layerRank(layer, file) {
  if (layer === null)
    return LAYERS.length
  const rank = LAYERS.indexOf(layer)
  if (rank === -1)
    throw new Error(`${file} 用了未知的样式层 ${layer}`)
  return rank
}

function customDeclarations(rule) {
  return rule.nodes.filter(node => node.type === 'decl' && node.prop.startsWith('--'))
}

/**
 * 读一套主题。`sources` 按样式表的引入顺序排列，每项是 `{ file, css, own }`：
 * `own` 为真的是主题自己的文件，只有它们的根选择器会成为媒体表面规则的锚点；
 * 其余（共用的 data.css）只提供 token 的值。
 * `surfaceSources` 是 core 里给媒体表面声明 token 的样式表。
 *
 * 返回：
 * - `anchors`：主题根选择器（`:root` 或 `[data-astryx-theme='<name>']`），按出现顺序；
 * - `rootTokens`：主题根上每个 token 最终生效的值，按首次声明的顺序；
 * - `conditionalTokens`：条件块（如 `@media`）里在主题根上改写的 token → 条件；
 * - `surfaceTokens`：媒体表面自己声明的 token。
 */
export function collectTheme({ name, sources, surfaceSources }) {
  const attribute = themeAttribute(name)
  const anchors = []
  const winners = new Map()
  const conditionalTokens = new Map()
  const surfaceTokens = new Set()
  let order = 0

  const collectSurface = (rule) => {
    if (rule.selectors.some(selector => selector.includes(MEDIA_ATTRIBUTE))) {
      for (const decl of customDeclarations(rule))
        surfaceTokens.add(decl.prop)
    }
  }

  for (const { file, css, own } of sources) {
    postcss.parse(css, { from: file }).walkRules((rule) => {
      collectSurface(rule)
      const selectors = rule.selectors.map(normalizeSelector)
      const isRoot = selectors.every(selector => selector === ':root' || selector === attribute)
      if (!isRoot)
        return
      const { layer, conditions } = enclosing(rule)
      if (conditions.length > 0) {
        for (const decl of customDeclarations(rule))
          conditionalTokens.set(decl.prop, `${file}: ${conditions.join(' ')}`)
        return
      }
      if (own) {
        for (const selector of selectors) {
          if (!anchors.includes(selector))
            anchors.push(selector)
        }
      }
      const rank = layerRank(layer, file)
      for (const decl of customDeclarations(rule)) {
        order += 1
        const previous = winners.get(decl.prop)
        if (previous === undefined || rank >= previous.rank)
          winners.set(decl.prop, { value: decl.value, rank, first: previous?.first ?? order })
      }
    })
  }
  for (const { file, css } of surfaceSources)
    postcss.parse(css, { from: file }).walkRules(collectSurface)

  const rootTokens = new Map(
    [...winners].sort((a, b) => a[1].first - b[1].first).map(([token, { value }]) => [token, value]),
  )
  return { anchors, rootTokens, conditionalTokens, surfaceTokens }
}
