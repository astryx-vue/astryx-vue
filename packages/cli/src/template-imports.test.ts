import { mkdir, mkdtemp, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import { runCli } from './cli.ts'
import { assertResponse } from './envelope.ts'
import { importedSpecifiers } from './template-imports.ts'
import { analyzeTemplateNeeds } from './template-needs.ts'

describe('importedSpecifiers', () => {
  it('reads import statements, re-exports, and dynamic imports from script blocks', () => {
    const source = [
      '<script setup lang="ts">',
      'import type { Ref } from \'vue\'',
      'import {',
      '  Button,',
      '  Card,',
      '} from \'@astryx-vue/core\'',
      'import \'./side-effect.css\'',
      'export { x } from \'lodash-es\'',
      'const lazy = () => import(\'@astryx-vue/lab\')',
      '</script>',
    ].join('\n')
    expect(importedSpecifiers(source).sort()).toEqual(['./side-effect.css', '@astryx-vue/core', '@astryx-vue/lab', 'lodash-es', 'vue'])
  })

  it('ignores specifiers that are only comments, strings, template text, or code samples', () => {
    const source = [
      '<script setup lang="ts">',
      'import { ref } from \'vue\'',
      '// import { x } from \'in-a-line-comment\'',
      '/* import { y } from \'in-a-block-comment\' */',
      'const sample = "import { Button } from \'in-a-string\'"',
      'const block = `import { Card } from \'in-a-template-literal\'`',
      'const url = \'http://example.com/a\'',
      '</script>',
      '<template>',
      '  <CodeBlock :code="`import { Button } from \'@astryxdesign/core/Button\'`" />',
      '  <p>import x from \'in-the-markup\'</p>',
      '</template>',
    ].join('\n')
    expect(importedSpecifiers(source)).toEqual(['vue'])
  })
})

describe('what a copied template needs', () => {
  it('does not ask for a package that only appears in a code sample', async () => {
    const cwd = await mkdtemp(join(tmpdir(), 'astryx-vue-imports-'))
    try {
      await writeFile(join(cwd, 'package.json'), JSON.stringify({ dependencies: { 'vue': '^3.5.0', '@astryx-vue/core': '^1.0.0' } }))
      const sample = '<script setup lang="ts">\nimport { Button } from \'@astryx-vue/core\'\n</script>\n<template><CodeBlock :code="`import { B } from \'@astryxdesign/core/Button\'`" /></template>\n'
      expect(analyzeTemplateNeeds(sample, cwd).missingPackages).toEqual([])

      const result = await runCli(['template', 'documentation-technical', 'src/pages/Doc.vue', '--json'], { cwd })
      const data = assertResponse(result.stdout, 'template.copy').data as { missingPackages: string[] }
      expect(data.missingPackages).not.toContain('@astryxdesign/core')
    }
    finally {
      await rm(cwd, { recursive: true, force: true })
    }
  })
})

describe('a template copied into a workspace member', () => {
  const sample = '<script setup lang="ts">\nimport { Button } from \'@astryx-vue/core\'\nimport { useRouter } from \'vue-router\'\n</script>\n<template><Button /></template>\n'

  async function workspace(): Promise<{ root: string, member: string }> {
    const root = await mkdtemp(join(tmpdir(), 'astryx-vue-ws-'))
    const member = join(root, 'apps', 'web')
    await mkdir(member, { recursive: true })
    await writeFile(join(root, 'pnpm-workspace.yaml'), 'packages:\n  - apps/*\n')
    await writeFile(join(root, 'pnpm-lock.yaml'), 'lockfileVersion: 9\n')
    await writeFile(join(root, 'package.json'), JSON.stringify({ name: 'root', devDependencies: { 'vue-router': '^4.0.0' } }))
    await writeFile(join(member, 'package.json'), JSON.stringify({ name: '@acme/web', dependencies: { vue: '^3.5.0' } }))
    return { root, member }
  }

  it('counts what the workspace root declares and installs into the receiving package', async () => {
    const { root, member } = await workspace()
    try {
      const needs = analyzeTemplateNeeds(sample, member)
      expect(needs.missingPackages).toEqual(['@astryx-vue/core'])
      expect(needs.installCommand).toBe('pnpm --filter @acme/web add @astryx-vue/core')
    }
    finally {
      await rm(root, { recursive: true, force: true })
    }
  })

  it('judges a template written below the workspace root by the package that receives it', async () => {
    const { root, member } = await workspace()
    try {
      await writeFile(join(member, 'package.json'), JSON.stringify({ name: '@acme/web', dependencies: { 'vue': '^3.5.0', '@astryx-vue/core': '^1.0.0' } }))
      await mkdir(join(member, 'src'), { recursive: true })
      const fromRoot = analyzeTemplateNeeds(sample, root, join(member, 'src'))
      expect(fromRoot.missingPackages).toEqual([])
      expect(fromRoot.installCommand).toBeNull()

      await writeFile(join(member, 'package.json'), JSON.stringify({ name: '@acme/web', dependencies: { vue: '^3.5.0' } }))
      const missing = analyzeTemplateNeeds(sample, root, join(member, 'src'))
      expect(missing.installCommand).toBe('pnpm --filter @acme/web add @astryx-vue/core')

      const result = await runCli(['template', 'login-card', 'apps/web/src/Page.vue', '--json'], { cwd: root })
      const data = assertResponse(result.stdout, 'template.copy').data as { installCommand: string | null }
      expect(data.installCommand).toBe('pnpm --filter @acme/web add @astryx-vue/core')
    }
    finally {
      await rm(root, { recursive: true, force: true })
    }
  })

  it('does not filter when the receiving package is not a listed member or its name is unsafe', async () => {
    const { root, member } = await workspace()
    try {
      const other = join(root, 'tools', 'cli')
      await mkdir(other, { recursive: true })
      await writeFile(join(other, 'package.json'), JSON.stringify({ name: 'tools-cli' }))
      expect(analyzeTemplateNeeds(sample, root, other).installCommand).toBe('pnpm add @astryx-vue/core vue-router')

      await writeFile(join(member, 'package.json'), JSON.stringify({ name: 'web; rm -rf $(pwd)' }))
      expect(analyzeTemplateNeeds(sample, root, member).installCommand).toBe('pnpm add @astryx-vue/core')
    }
    finally {
      await rm(root, { recursive: true, force: true })
    }
  })

  it('keeps a plain command for a project that is not in a workspace', async () => {
    const cwd = await mkdtemp(join(tmpdir(), 'astryx-vue-solo-'))
    try {
      await writeFile(join(cwd, 'package.json'), JSON.stringify({ name: 'solo', dependencies: { vue: '^3.5.0' } }))
      await writeFile(join(cwd, 'yarn.lock'), '')
      expect(analyzeTemplateNeeds(sample, cwd).installCommand).toBe('yarn add @astryx-vue/core vue-router')
    }
    finally {
      await rm(cwd, { recursive: true, force: true })
    }
  })
})
