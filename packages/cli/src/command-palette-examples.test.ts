import { describe, expect, it } from 'vitest'
import { catalog } from './catalog.ts'
import { runCli } from './cli.ts'

describe('commandPalette examples', () => {
  it('carry the Filter chips, Drill in, and Ask examples with their source', async () => {
    const record = catalog.components.find(component => component.name === 'CommandPalette')
    const titles = record?.examples.map(example => example.title.en) ?? []
    expect(titles).toEqual(expect.arrayContaining(['Filter chips', 'Drill in', 'Ask']))

    const full = await runCli(['component', 'CommandPalette', '--detail', 'full'])
    expect(full.stdout).toContain('Filter chips')
    expect(full.stdout).toContain('CommandPaletteInput')
    expect(full.stdout).toContain('useClipboard')
  })
})

describe('page template frames', () => {
  const source = (slug: string): string => catalog.templates.find(template => template.slug === slug)?.source ?? ''

  it('build the gallery and library image frames with AspectRatio instead of a div', () => {
    for (const slug of ['classic-gallery', 'library']) {
      expect(source(slug)).toContain('<AspectRatio')
      expect(source(slug)).not.toMatch(/aspect-ratio|aspectRatio/)
    }
  })

  it('wrap the progress chart and the comparison bar in Stack components', () => {
    expect(source('dashboard-progress')).not.toContain('<div dir')
    expect(source('dashboard-comparison')).toContain('<HStack class="breakdown-bar">')
  })

  it('stay ready to copy where they were', () => {
    for (const slug of ['classic-gallery', 'library', 'dashboard-comparison'])
      expect(catalog.templates.find(template => template.slug === slug)?.isReady).toBe(true)
  })
})
