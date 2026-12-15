import { mkdir, mkdtemp, rm, symlink, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import { catalog } from './catalog.ts'
import { runCli } from './cli.ts'
import { assertResponse } from './envelope.ts'

interface UpgradeData {
  status: string
  package: string
  current: string | null
  latest: string
  guideUrl: string
  changelogUrl: string
  sections: { title: string, body: string }[]
  renames: { from: string, to: string }[]
  hits: { file: string, line: number, text: string, from: string, to: string }[]
  truncated: boolean
  notes: string[]
  commands: string[]
}

async function project(files: Record<string, string>): Promise<string> {
  const dir = await mkdtemp(join(tmpdir(), 'astryx-vue-upgrade-'))
  for (const [path, content] of Object.entries(files)) {
    await mkdir(join(dir, path, '..'), { recursive: true })
    await writeFile(join(dir, path), content)
  }
  return dir
}

async function report(cwd: string, extra: string[] = []): Promise<UpgradeData> {
  return assertResponse((await runCli(['upgrade', '--json', ...extra], { cwd })).stdout, 'upgrade.report').data as UpgradeData
}

const OUTDATED_SOURCE = [
  'import { TextInput } from \'@astryx-vue/core/TextInput\'',
  '<TextInput label="Name" labelHidden />',
  'const theme = defineTheme({ components: { progressbar: { base: {} }, textarea: { base: {} } } })',
  '<textarea></textarea>',
  'useDismiss({ enableEscape: true })',
  '',
].join('\n')

describe('upgrade', () => {
  it('names one command for every listed package released with core', async () => {
    const version = catalog.packages.find(pkg => pkg.name === '@astryx-vue/core')?.version
    const cwd = await project({
      'package.json': JSON.stringify({ name: 'demo', packageManager: 'pnpm@9.0.0', dependencies: { '@astryx-vue/core': '^0.3.0', '@astryx-vue/themes': '^0.3.0', 'vue': '^3.5.0' } }),
    })
    try {
      const data = await report(cwd)
      expect(data.commands).toEqual([`pnpm add @astryx-vue/core@${version} @astryx-vue/themes@${version}`])
      const text = (await runCli(['upgrade'], { cwd })).stdout
      expect(text).toContain(`pnpm add @astryx-vue/core@${version} @astryx-vue/themes@${version}`)
    }
    finally {
      await rm(cwd, { recursive: true, force: true })
    }
  })

  it('reads the installed version and compares it with the catalog', async () => {
    const cwd = await project({
      'package.json': JSON.stringify({ name: 'demo', dependencies: { '@astryx-vue/core': '^0.3.0' } }),
      'src/App.vue': OUTDATED_SOURCE,
    })
    try {
      const data = await report(cwd)
      expect(data.status).toBe('outdated')
      expect(data.package).toBe('@astryx-vue/core')
      expect(data.current).toBe('0.3.0')
      expect(data.latest).toBe(catalog.packages.find(pkg => pkg.name === '@astryx-vue/core')?.version)
      // The changes come from the upgrade guide, not from a second write-up.
      expect(data.sections).toEqual(catalog.upgrade.sections.en)
      expect(data.sections.some(section => section.title.includes('labelHidden'))).toBe(true)
      expect(data.guideUrl).toBe(catalog.upgrade.guideUrl.en)
      expect(data.changelogUrl).toBe(catalog.upgrade.changelogUrl.en)
    }
    finally {
      await rm(cwd, { recursive: true, force: true })
    }
  })

  it('lists the lines that still use an old name, and only those lines', async () => {
    const cwd = await project({
      'package.json': JSON.stringify({ name: 'demo', dependencies: { '@astryx-vue/core': '0.3.0' } }),
      'src/App.vue': OUTDATED_SOURCE,
      'src/ok.vue': '<template><Button label="fine" /></template>\n',
      'node_modules/@astryx-vue/core/index.js': 'labelHidden\n',
    })
    try {
      const data = await report(cwd)
      const found = data.hits.map(hit => `${hit.file}:${hit.line}:${hit.from}`)
      expect(found).toContain('src/App.vue:2:labelHidden')
      expect(found).toContain('src/App.vue:3:progressbar')
      expect(found).toContain('src/App.vue:3:textarea')
      expect(found).toContain('src/App.vue:5:enableEscape')
      // An HTML tag is not a theme target key, and installed packages are not
      // the reader's code.
      expect(data.hits.some(hit => hit.line === 4)).toBe(false)
      expect(data.hits.every(hit => !hit.file.startsWith('node_modules'))).toBe(true)
      expect(data.hits.every(hit => hit.from !== hit.to)).toBe(true)
    }
    finally {
      await rm(cwd, { recursive: true, force: true })
    }
  })

  it('reports TabList isFullBleed only on TabList tags, and edgeCompensation by the component it sits on', async () => {
    const tabList = (rename: { from: string, component?: string }) => rename.component === 'TabList'
    expect(catalog.upgrade.renames.filter(tabList)).toEqual([
      { from: 'isFullBleed', to: 'edge="bleed"', component: 'TabList' },
      { from: 'edgeCompensation="inline"', to: 'edge="bleed"', component: 'TabList' },
    ])
    expect(catalog.upgrade.renames).toContainEqual({ from: 'edgeCompensation="inline"', to: 'edge="outset"', component: 'List' })

    const cwd = await project({
      'package.json': JSON.stringify({ name: 'demo', dependencies: { '@astryx-vue/core': '0.3.0' } }),
      'src/Tabs.vue': [
        '<template>',
        '  <TabList v-model:value="tab" is-full-bleed>',
        '    <Tab value="a" label="A" />',
        '  </TabList>',
        '  <Divider is-full-bleed />',
        '  <tab-list',
        '    v-model:value="tab"',
        '    :title="a > b"',
        '    :is-full-bleed="false"',
        '  />',
        '  <ScrollableArea :isFullBleed="true" />',
        '  <TabList v-model:value="tab" edge-compensation="inline" />',
        '  <List edge-compensation="inline" />',
        '</template>',
        '',
      ].join('\n'),
    })
    try {
      const data = await report(cwd)
      const found = data.hits.map(hit => `${hit.line}:${hit.from}→${hit.to}`)
      expect(found).toEqual([
        '2:isFullBleed→edge="bleed"',
        '9:isFullBleed→edge="bleed"',
        '12:edgeCompensation="inline"→edge="bleed"',
        '13:edgeCompensation="inline"→edge="outset"',
      ])
      const text = (await runCli(['upgrade'], { cwd })).stdout
      expect(text).toContain('TabList: isFullBleed → edge="bleed"')
      expect(text).toContain('src/Tabs.vue:9  isFullBleed → edge="bleed"')
    }
    finally {
      await rm(cwd, { recursive: true, force: true })
    }
  })

  it('says nothing is needed when the project is current', async () => {
    const latest = catalog.packages.find(pkg => pkg.name === '@astryx-vue/core')?.version ?? '0.0.0'
    const cwd = await project({ 'package.json': JSON.stringify({ name: 'demo', dependencies: { '@astryx-vue/core': `^${latest}` } }) })
    try {
      const data = await report(cwd)
      expect(data.status).toBe('up-to-date')
      expect(data.sections).toEqual([])
      expect(data.hits).toEqual([])
      const text = await runCli(['upgrade'], { cwd })
      expect(text.stdout).toContain('Nothing to upgrade.')
      expect(text.stdout).toContain(data.changelogUrl)
    }
    finally {
      await rm(cwd, { recursive: true, force: true })
    }
  })

  it('says the CLI is older when the project already has a newer core', async () => {
    const cwd = await project({ 'package.json': JSON.stringify({ name: 'demo', dependencies: { '@astryx-vue/core': '^99.0.0' } }) })
    try {
      const data = await report(cwd)
      expect(data.status).toBe('cli-older')
      expect(data.sections).toEqual([])
      const text = await runCli(['upgrade'], { cwd })
      expect(text.stdout).toContain('older than')
      expect(text.stdout).not.toContain('Nothing to upgrade')
    }
    finally {
      await rm(cwd, { recursive: true, force: true })
    }
  })

  it('finds the project from any folder inside it', async () => {
    const cwd = await project({
      'package.json': JSON.stringify({ name: 'demo', dependencies: { '@astryx-vue/core': '0.3.0' } }),
      'src/components/App.vue': OUTDATED_SOURCE,
    })
    try {
      const data = await report(join(cwd, 'src/components'))
      expect(data.status).toBe('outdated')
      expect(data.hits.map(hit => hit.file)).toContain('src/components/App.vue')
    }
    finally {
      await rm(cwd, { recursive: true, force: true })
    }
  })

  it('lists hits in the same order on every machine and does not follow links', async () => {
    const cwd = await project({
      'package.json': JSON.stringify({ name: 'demo', dependencies: { '@astryx-vue/core': '0.3.0' } }),
      'src/Z.vue': 'labelHidden\n',
      'src/a.vue': 'labelHidden\n',
      'node_modules/pkg/index.js': 'labelHidden\n',
    })
    try {
      await symlink(join(cwd, 'node_modules/pkg'), join(cwd, 'src/linked'))
      await symlink(join(cwd, 'node_modules/pkg/index.js'), join(cwd, 'src/linked.js'))
      const data = await report(cwd)
      expect(data.hits.map(hit => hit.file)).toEqual(['src/Z.vue', 'src/a.vue'])
    }
    finally {
      await rm(cwd, { recursive: true, force: true })
    }
  })

  it('points at the install command when core is not a dependency', async () => {
    const cwd = await project({ 'package.json': JSON.stringify({ name: 'demo' }), 'pnpm-lock.yaml': '' })
    try {
      const data = await report(cwd)
      expect(data.status).toBe('not-installed')
      expect(data.notes).toEqual(['pnpm add @astryx-vue/core'])
      const text = await runCli(['upgrade'], { cwd })
      expect(text.stdout).toContain('pnpm add @astryx-vue/core')
      expect(text.stdout).toContain(data.guideUrl)
    }
    finally {
      await rm(cwd, { recursive: true, force: true })
    }
  })

  it('does not pretend to know a version it cannot read', async () => {
    const cwd = await project({ 'package.json': JSON.stringify({ name: 'demo', dependencies: { '@astryx-vue/core': 'workspace:*' } }) })
    try {
      const data = await report(cwd)
      expect(data.status).toBe('unknown')
      expect(data.current).toBeNull()
      expect(data.sections).toEqual([])
    }
    finally {
      await rm(cwd, { recursive: true, force: true })
    }
  })

  it('prints the guide sections and the hits as text, and speaks Chinese with --zh', async () => {
    const cwd = await project({
      'package.json': JSON.stringify({ name: 'demo', dependencies: { '@astryx-vue/core': '0.3.0' } }),
      'src/App.vue': OUTDATED_SOURCE,
    })
    try {
      const full = await runCli(['upgrade'], { cwd })
      expect(full.stdout).toContain('@astryx-vue/core 0.3.0 → ')
      expect(full.stdout).toContain('What changed:')
      expect(full.stdout).toContain('src/App.vue:2')
      expect(full.stdout).toContain('Read only: upgrade changes no file.')

      const dense = await runCli(['upgrade', '--dense'], { cwd })
      expect(dense.stdout.length).toBeLessThan(full.stdout.length)
      expect(dense.stdout).not.toContain('What changed:')

      const chinese = await runCli(['upgrade', '--zh'], { cwd })
      expect(chinese.stdout).toContain('升级指南')
      expect(chinese.stdout).toContain('只读：upgrade 不改任何文件。')
    }
    finally {
      await rm(cwd, { recursive: true, force: true })
    }
  })
})
