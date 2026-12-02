import type { DiffViewerFile } from './diffTypes.js'
import { createCodeLanguage } from '@astryx-vue/core'
import { dockerfile } from '@astryx-vue/core/Code/languages/dockerfile'
import { graphql } from '@astryx-vue/core/Code/languages/graphql'
import { enableAutoUnmount, mount } from '@vue/test-utils'
import { afterEach, describe, expect, it } from 'vitest'
import { createDiffFile } from './createDiffFile.js'
import DiffViewer from './DiffViewer.vue'
import { inferLanguage } from './language.js'

enableAutoUnmount(afterEach)

function keywords(file: DiffViewerFile, props: Record<string, unknown> = {}): string[] {
  const wrapper = mount(DiffViewer, { props: { file, ...props } })
  return wrapper.findAll('.astryx-token-keyword').map(node => node.text())
}

const schema = createDiffFile({
  oldValue: 'type User {}\n',
  newValue: 'type User { name: String }\n',
  newPath: 'api/schema.graphql',
})

describe('diffViewer language values', () => {
  it('takes a language value as language', () => {
    expect(keywords(schema, { language: 'graphql' })).toEqual([])
    expect(keywords(schema, { language: graphql })).toContain('type')
  })

  it('infers a listed value from the file extension or name, a later entry winning', () => {
    expect(keywords(schema)).toEqual([])
    expect(keywords(schema, { codeLanguages: [dockerfile, graphql] })).toContain('type')

    const docker = createDiffFile({ oldValue: 'FROM node:20\n', newValue: 'FROM node:22\n', newPath: 'Dockerfile' })
    expect(keywords(docker, { codeLanguages: [graphql, dockerfile] })).toContain('FROM')
  })

  it('infers a custom language from its extension', () => {
    const zig = createCodeLanguage({
      name: 'zig',
      identifiers: ['zig'],
      fileExtensions: ['zig'],
      tokenize: () => [{ type: 'keyword', start: 0, end: 3 }],
    })
    const file = createDiffFile({ oldValue: 'pub a\n', newValue: 'pub b\n', newPath: 'src/main.zig' })
    expect(keywords(file, { codeLanguages: [zig] })).toContain('pub')
  })

  it('infers the newer built-ins from their extensions', () => {
    expect(inferLanguage('src/main.rs')).toBe('rust')
    expect(inferLanguage('cmd/app.go')).toBe('go')
    expect(inferLanguage('lib/a.hpp')).toBe('cpp')
    expect(inferLanguage('db/q.sql')).toBe('sql')
    expect(inferLanguage('Makefile')).toBe('plaintext')
  })
})
