import type { BuildKit, KitComponent, TemplateMatch } from './build.ts'
import type { ComponentRecord, TableRow, TemplateRecord, TopicRecord } from './catalog-types.ts'
import type { SearchHit } from './query.ts'
import type { SearchType } from './spec.ts'
import type { CopyReceipt } from './templates.ts'
import { examplesFor, text } from './catalog.ts'
import { formatPractices, formatPropsList, formatTable, propColumns } from './format-sections.ts'
import { firstSentence } from './generate/markdown.ts'
import { printedCommand } from './printed-command.ts'
import { displayName } from './query.ts'
import { BINARY, CORE_PACKAGE } from './spec.ts'
import { componentsToRead } from './templates.ts'

interface Listing {
  name: string
  description: string
  /** Left out of the line unless it is not core, so the long lists stay readable. */
  package?: string
}

const KIND_LABELS: Record<'en' | 'zh', Record<TopicRecord['kind'], string>> = {
  en: { guide: 'Guides', theme: 'Themes' },
  zh: { guide: '指南', theme: '主题' },
}

export function formatComponentList(components: readonly ComponentRecord[], locale: 'en' | 'zh', dense: boolean): string {
  const groups = new Map<string, Listing[]>()
  for (const component of components) {
    const title = text(component.groupTitle, locale)
    const list = groups.get(title) ?? []
    list.push({ name: label(component, locale), description: text(component.summary, locale), package: component.package })
    groups.set(title, list)
  }
  return formatGroupedList(groups, dense)
}

export function formatComposableList(composables: readonly ComponentRecord[], locale: 'en' | 'zh', dense: boolean): string {
  const groups = new Map<string, Listing[]>()
  for (const composable of composables) {
    const title = text(composable.groupTitle, locale)
    const list = groups.get(title) ?? []
    list.push({ name: displayName(composable), description: text(composable.summary, locale), package: composable.package })
    groups.set(title, list)
  }
  return formatGroupedList(groups, dense)
}

export function formatTopicList(topics: readonly TopicRecord[], locale: 'en' | 'zh', dense: boolean): string {
  const groups = new Map<string, Listing[]>()
  for (const topic of topics) {
    const title = KIND_LABELS[locale][topic.kind]
    const list = groups.get(title) ?? []
    list.push({ name: topic.id, description: text(topic.summary, locale) })
    groups.set(title, list)
  }
  return formatGroupedList(groups, dense)
}

export function formatComposableDetail(composable: ComponentRecord, locale: 'en' | 'zh', dense: boolean): string {
  return formatDetail(composable, locale, dense)
}

export function formatComponentDetail(component: ComponentRecord, locale: 'en' | 'zh', dense: boolean): string {
  return formatDetail(component, locale, dense)
}

export function formatTopicDetail(topic: TopicRecord, locale: 'en' | 'zh', dense: boolean, depthLimited?: string): string {
  const title = text(topic.title, locale)
  const docsUrl = text(topic.docsUrl, locale)
  const body = (depthLimited ?? text(topic.body, locale)).replace(/^# .*\n+/, '')
  if (dense)
    return `${title}  ${topic.id}\n${docsUrl}\n${denseBody(body)}\n`
  return `${[`# ${title}`, '', `Topic: ${topic.id}`, `Docs: ${docsUrl}`, '', body].join('\n').trim()}\n`
}

function formatDetail(record: ComponentRecord, locale: 'en' | 'zh', dense: boolean): string {
  const name = displayName(record)
  const summary = text(record.summary, locale)
  const docsUrl = text(record.docsUrl, locale)
  if (dense) {
    const api = record.kind === 'composable'
      ? record.props[locale].map(group => `${group.heading}: ${group.rows.map(row => propBrief(row)).join(' | ')}`)
      : record.props[locale].length > 0
        ? [`props: ${record.props[locale].flatMap(group => group.rows.map(row => propBrief(row))).join(' | ')}`]
        : []
    const slots = record.slots[locale].flatMap(group => group.rows.map(row => row.name))
    const events = record.events[locale].flatMap(group => group.rows.map(row => row.name))
    const examples = examplesFor(record, locale).map(example => example.title).filter(Boolean)
    const lines = [
      [name, record.importPath ?? '', text(record.groupTitle, locale)].filter(Boolean).join('  '),
      firstSentence(summary),
      ...api,
      slots.length > 0 ? `slots: ${slots.join(', ')}` : '',
      events.length > 0 ? `events: ${events.join(', ')}` : '',
      examples.length > 0 ? `examples: ${examples.join(', ')}` : '',
      docsUrl,
    ].filter(Boolean)
    return `${lines.join('\n')}\n`
  }

  const lines = [
    `# ${name}`,
    '',
    summary,
    '',
    record.importPath ? `Import: \`${importStatement(record)}\`` : '',
    `Group: ${text(record.groupTitle, locale)}`,
    `Docs: ${docsUrl}`,
    '',
    '## Usage',
    '',
    text(record.usage, locale),
  ]
  const practices = record.practices[locale]
  if (practices.length > 0) {
    lines.push('', '## Best practices', '')
    lines.push(...formatPractices(practices))
  }
  const examples = examplesFor(record, locale)
  if (examples.length > 0) {
    lines.push('', '## Examples', '')
    for (const example of examples) {
      const exampleTitle = example.title || 'Example'
      lines.push(`### ${exampleTitle}`)
      if (example.description)
        lines.push('', example.description)
      if (example.code)
        lines.push('', '```vue', example.code, '```')
      lines.push('')
    }
  }
  for (const group of record.props[locale])
    lines.push('', `## ${group.heading}`, '', record.kind === 'composable' ? formatTable(group, propColumns(group)) : formatPropsList(group, locale === 'zh'))
  for (const group of record.slots[locale])
    lines.push('', `## ${group.heading}`, '', formatTable(group, ['name', 'description']))
  for (const group of record.events[locale])
    lines.push('', `## ${group.heading}`, '', formatTable(group, ['name', 'payload', 'description']))
  for (const note of record.notes[locale])
    lines.push('', `## ${note.heading}`, '', note.text)
  if (record.anatomy[locale].length > 0) {
    lines.push('', '## Anatomy', '')
    for (const part of record.anatomy[locale])
      lines.push(`- ${part.name}: ${part.description}`)
  }
  if (record.accessibility[locale].length > 0) {
    lines.push('', '## Accessibility', '')
    for (const item of record.accessibility[locale])
      lines.push(`- ${item.name} (${item.requirement}): ${item.description}`)
  }
  return `${lines.filter(line => line !== undefined).join('\n').replace(/\n{3,}/g, '\n\n').trim()}\n`
}

function formatGroupedList(groups: Map<string, Listing[]>, dense: boolean): string {
  const blocks: string[] = []
  for (const [title, list] of groups) {
    const lines = list.map(item => dense
      ? `  ${item.name}${packageNote(item)}`
      : `  ${item.name}${packageNote(item)}  ${firstSentence(item.description)}`)
    blocks.push([title, ...lines].join('\n'))
  }
  return `${blocks.join('\n\n')}\n`
}

function packageNote(item: Listing): string {
  return item.package && item.package !== CORE_PACKAGE ? `  (${item.package})` : ''
}

function label(component: ComponentRecord, locale: 'en' | 'zh'): string {
  return locale === 'zh' && component.title.zh !== component.name
    ? `${component.name} (${component.title.zh})`
    : component.name
}

/** Drops blank lines outside fenced code blocks, keeping headings, lists, and code intact. */
function denseBody(body: string): string {
  let fence = false
  const lines: string[] = []
  for (const line of body.split('\n')) {
    if (line.startsWith('```'))
      fence = !fence
    if (!fence && line.trim() === '')
      continue
    lines.push(line)
  }
  return lines.join('\n').trim()
}

/** A deprecated component's way out: the replacement, then the first sentence of how to move. */
function deprecationLine(deprecation: { replacement: string, description: string }, locale: 'en' | 'zh'): string {
  const lead = locale === 'zh' ? `已废弃，改用 ${deprecation.replacement}：` : `Deprecated, use ${deprecation.replacement}: `
  return `${lead}${firstSentence(deprecation.description)}`
}

/** The command that lists what a `--type` search covered; an open search points at the components. */
const BROWSE_COMMANDS: Record<SearchType | 'all', string> = {
  all: 'component --list',
  component: 'component --list',
  composable: 'composable --list',
  doc: 'docs --list',
  template: 'template --list',
}

export function formatSearch(query: string, matchCount: number, results: readonly SearchHit[], locale: 'en' | 'zh', dense: boolean, type?: SearchType): string {
  if (results.length === 0) {
    const browse = `${BINARY} ${BROWSE_COMMANDS[type ?? 'all']}`
    return locale === 'zh'
      ? `没有匹配「${query}」的结果。换个更宽的词，或浏览：${printedCommand(browse, { locale })}\n`
      : `No matches for "${query}". Try a broader term, or browse: ${printedCommand(browse, { locale })}\n`
  }
  const lines = results.map((hit) => {
    // The package says what to install, so every result carries it.
    const unready = hit.isReady === false ? (locale === 'zh' ? '（不可用）' : ' (not ready)') : ''
    const deprecated = hit.deprecated ? (locale === 'zh' ? '（已废弃）' : ' (deprecated)') : ''
    const head = `[${hit.domain}] ${hit.name}${unready}${deprecated}  ${hit.package}`
    const follow = `→ ${printedCommand(hit.command, { locale, dense })}`
    if (dense)
      return `${head}  ${follow}`
    const replacement = hit.deprecated ? [`  ${deprecationLine(hit.deprecated, locale)}`] : []
    return [head, `  ${firstSentence(hit.description)}`, ...replacement, `  ${follow}`].join('\n')
  })
  const heading = matchCount > results.length
    ? (locale === 'zh' ? `「${query}」的结果（${results.length}/${matchCount}）` : `Results for "${query}" (${results.length} of ${matchCount})`)
    : (locale === 'zh' ? `「${query}」的结果（${results.length}）` : `Results for "${query}" (${results.length})`)
  return `${[heading, '', ...lines].join('\n')}\n`
}

function importStatement(component: ComponentRecord): string {
  const imported = component.exportName ?? component.name
  return `import { ${imported} } from '${component.importPath}'`
}

function propBrief(row: TableRow): string {
  const value = row.default && !/^[—-]$/.test(row.default) ? `=${row.default}` : ''
  return `${row.name}${value}`
}

export function formatTemplateList(templates: readonly TemplateRecord[], locale: 'en' | 'zh', dense: boolean): string {
  if (templates.length === 0)
    return locale === 'zh' ? '还没有 block 模板。目前全部模板都是 page。\n' : 'No block templates yet. Every template is a page.\n'
  const groups = new Map<string, TemplateRecord[]>()
  for (const template of templates) {
    const title = text(template.category, locale)
    groups.set(title, [...(groups.get(title) ?? []), template])
  }
  const blocks: string[] = []
  for (const [title, list] of groups) {
    const lines = list.map((template) => {
      const status = template.isReady ? '' : (locale === 'zh' ? '（不可用）' : ' (not ready)')
      return dense
        ? `  ${template.slug}${status}`
        : `  ${template.slug}  ${text(template.title, locale)}${status} — ${firstSentence(text(template.description, locale))}`
    })
    blocks.push([title, ...lines].join('\n'))
  }
  const notReady = templates.filter(template => !template.isReady).length
  const runtime = locale === 'zh'
    ? '可复制的模板只用 vue 和 @astryx-vue/core，不用再装别的包。'
    : 'Every ready template runs on vue and @astryx-vue/core alone, so there is nothing else to install.'
  const footer = notReady > 0
    ? (locale === 'zh'
        ? `有 ${notReady} 个模板标了（不可用）：它们引用了用户项目装不上的包，能读不能复制。用 \`${BINARY} template <slug>\` 看原因。`
        : `${notReady} template(s) are marked not ready: they import a package a project cannot install, so they can be read but not copied. \`${BINARY} template <slug>\` says why.`)
    : ''
  return `${blocks.join('\n\n')}\n\n${[runtime, footer].filter(Boolean).join('\n')}\n`
}

/**
 * The packages a page needs, `vue` first so a reader meets their own framework
 * before the design system. A ready page adds nothing else, which is the point
 * worth saying out loud: copy it and run, no install step.
 */
function dependencyLine(template: TemplateRecord, locale: 'en' | 'zh'): string {
  const names = [
    ...(template.dependencies.includes('vue') ? ['vue'] : []),
    ...template.dependencies.filter(name => name !== 'vue'),
  ]
  const zh = locale === 'zh'
  const alone = template.isReady ? (zh ? '（不用再装别的包）' : ' (nothing else to install)') : ''
  return zh ? `依赖：${names.join('、')}${alone}` : `Dependencies: ${names.join(', ')}${alone}`
}

export function formatTemplateDetail(template: TemplateRecord, locale: 'en' | 'zh', dense: boolean, source: string): string {
  const title = text(template.title, locale)
  const status = template.isReady
    ? (locale === 'zh' ? '状态：可复制' : 'Status: ready to copy')
    : (locale === 'zh' ? `状态：不可复制 — ${text(template.notReadyReason ?? { en: '', zh: '' }, locale)}` : `Status: not copyable — ${text(template.notReadyReason ?? { en: '', zh: '' }, locale)}`)
  const head = dense
    ? [title, template.slug, status, dependencyLine(template, locale), template.componentsUsed.join(', '), text(template.docsUrl, locale)]
    : [
        `# ${title}`,
        '',
        `${template.slug}  ${template.kind}  ${text(template.category, locale)}`,
        '',
        text(template.description, locale),
        '',
        `Docs: ${text(template.docsUrl, locale)}`,
        status,
        dependencyLine(template, locale),
        '',
        `Components: ${template.componentsUsed.join(', ')}`,
        ...readComponentsLines(template, locale),
      ]
  if (dense)
    return `${head.join('\n')}\n\n${source.trim()}\n`
  return `${head.join('\n')}\n\n## Source\n\n\`\`\`vue\n${source.trim()}\n\`\`\`\n`
}

/** The one command that reads every component a page uses, so an agent does not look them up one at a time. */
export function readComponentsLine(components: readonly string[], locale: 'en' | 'zh'): string {
  if (components.length === 0)
    return ''
  const command = printedCommand(`${BINARY} component ${components.join(' ')}`, { locale })
  return locale === 'zh' ? `一次读完它用到的组件：${command}` : `Read the components it uses in one call: ${command}`
}

function readComponentsLines(template: TemplateRecord, locale: 'en' | 'zh'): string[] {
  const line = readComponentsLine(componentsToRead(template), locale)
  return line ? [line] : []
}

export function formatTemplateSkeleton(template: TemplateRecord, locale: 'en' | 'zh', skeleton: string): string {
  const lines = [
    `# ${text(template.title, locale)} — ${locale === 'zh' ? '骨架' : 'skeleton'}`,
    '',
    text(template.description, locale),
    '',
    `${locale === 'zh' ? '组件' : 'Components'}: ${template.componentsUsed.join(', ')}`,
    dependencyLine(template, locale),
    '',
    skeleton,
  ]
  return `${lines.join('\n').trim()}\n`
}

export function formatTemplateCopy(receipt: CopyReceipt, locale: 'en' | 'zh'): string {
  const zh = locale === 'zh'
  const lines = [zh ? `已写入 ${receipt.outputPath}` : `Wrote ${receipt.outputPath}`]
  if (receipt.demoMediaReplaced > 0) {
    lines.push(zh
      ? `把 ${receipt.demoMediaReplaced} 处演示图片地址换成了灰色占位图。`
      : `Replaced ${receipt.demoMediaReplaced} demo image path(s) with a grey placeholder.`)
  }
  if (receipt.missingPackages.length > 0) {
    lines.push(zh ? `缺少的包：${receipt.missingPackages.join(', ')}` : `Missing packages: ${receipt.missingPackages.join(', ')}`)
    if (receipt.installCommand)
      lines.push(zh ? `安装：${receipt.installCommand}` : `Install: ${receipt.installCommand}`)
  }
  for (const note of receipt.notes)
    lines.push(note)
  const read = readComponentsLine(receipt.components, locale)
  if (read)
    lines.push(read)
  return `${lines.join('\n')}\n`
}

export function formatBuildHelp(locale: 'en' | 'zh'): string {
  if (locale === 'zh') {
    return [
      `${BINARY} build "<一句话想法>"`,
      '',
      '把一句话变成起点：最接近的页面模板，加上要用的组件。完全离线，结果确定，不调用模型。',
      '',
      '步骤：',
      `  1. \`${BINARY} build "登录页"\` 看推荐的模板和组件。`,
      `  2. \`${BINARY} template <slug> ./src/pages\` 把它落到项目里再改。`,
      `  3. 写代码前用 \`${BINARY} component <Name>\` 和 \`${BINARY} composable <Name>\` 查用法，不要猜 props。`,
      '',
      '规则：',
      '  - 只在名字、标题、描述、关键词和用到的组件上做关键词加权匹配，没有网络，没有模型。',
      '  - 标为「不可用」的模板排在可复制模板之后，复制会被拒绝。',
      '  - 匹配太弱时宁可不给，也不硬凑。',
      '',
      `相关命令：\`${BINARY} template --list\`、\`${BINARY} search <query> --type template\`、\`${BINARY} manifest --json\`。`,
      '',
    ].join('\n')
  }
  return [
    `${BINARY} build "<one sentence>"`,
    '',
    'Turns one sentence into a starting point: the closest page template plus the components to use. Offline, deterministic, no model.',
    '',
    'Steps:',
    `  1. \`${BINARY} build "login page"\` to see the template and components it recommends.`,
    `  2. \`${BINARY} template <slug> ./src/pages\` to copy it into the project and change it.`,
    `  3. \`${BINARY} component <Name>\` and \`${BINARY} composable <Name>\` before writing code. Do not guess props.`,
    '',
    'Rules:',
    '  - Weighted keyword match over slug, title, description, keywords, and the components a template uses. No network, no model.',
    '  - Templates marked not ready rank below ready ones, and copying them is refused.',
    '  - A weak match is dropped rather than padded.',
    '',
    `Related: \`${BINARY} template --list\`, \`${BINARY} search <query> --type template\`, \`${BINARY} manifest --json\`.`,
    '',
  ].join('\n')
}

export function formatBuildKit(kit: BuildKit, dense: boolean): string {
  const zh = kit.locale === 'zh'
  const lines: string[] = [`${zh ? '想法' : 'Idea'}: ${kit.idea}`, '']

  lines.push('TEMPLATE')
  if (kit.template) {
    lines.push(...matchLines(kit.template, dense))
    lines.push(`  ${zh ? '下一步' : 'Next'}: ${kit.template.copyCommand}`)
  }
  else {
    lines.push(zh ? '  （没有匹配到模板）' : '  (no template matched)')
  }

  if (kit.otherTemplates.length > 0) {
    lines.push('', 'OTHER TEMPLATES')
    for (const match of kit.otherTemplates)
      lines.push(...matchLines(match, dense))
  }

  if (kit.components.length > 0) {
    lines.push('', 'COMPONENTS')
    for (const item of kit.components)
      lines.push(...componentLines(item, dense, kit.locale))
  }

  if (kit.composables.length > 0) {
    lines.push('', 'COMPOSABLES')
    for (const item of kit.composables)
      lines.push(...componentLines(item, dense, kit.locale))
  }

  if (kit.notes.length > 0) {
    lines.push('')
    for (const note of kit.notes)
      lines.push(`Note: ${note}`)
  }
  return `${lines.join('\n').trimEnd()}\n`
}

function matchLines(match: TemplateMatch, dense: boolean): string[] {
  if (dense)
    return [`  ${match.slug}${match.isReady ? '' : ' (not ready)'}`]
  const lines = [`  ${match.slug}  ${match.title}`, `  ${match.description}`]
  if (match.matchedTerms.length > 0)
    lines.push(`  Matched: ${match.matchedTerms.join(', ')}`)
  if (!match.isReady && match.notReadyReason)
    lines.push(`  Not ready: ${match.notReadyReason}`)
  return lines
}

function componentLines(item: KitComponent, dense: boolean, locale: 'en' | 'zh'): string[] {
  const deprecated = item.deprecated ? ' (deprecated)' : ''
  if (dense)
    return [`  ${item.name}${deprecated}`]
  const from = item.reason === 'template' ? '  (used by the template)' : ''
  const replacement = item.deprecated ? [`  ${deprecationLine(item.deprecated, 'en')}`] : []
  return [`  ${item.name}${deprecated} — ${firstSentence(item.description)}${from}`, ...replacement, `  → ${printedCommand(item.command, { locale, dense })}`]
}
