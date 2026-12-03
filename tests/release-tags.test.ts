import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import { listPublicPackages } from '../scripts/list-public-packages.mjs'
import { isSignatureLogConflict } from '../scripts/release.mjs'

const ROOT = join(import.meta.dirname, '..')

describe('dist-tags', () => {
  // 发布用 GitHub OIDC（Trusted Publisher），它只能 publish，不能事后 `npm dist-tag add`。
  // 包一旦写了别的 publishConfig.tag，正式版就永远到不了 latest，`npm install 包名` 会一直停在旧版本。
  it('publishes every public package to latest', () => {
    for (const dir of listPublicPackages(ROOT)) {
      const manifest = JSON.parse(readFileSync(join(ROOT, 'packages', dir, 'package.json'), 'utf8'))
      expect(manifest.publishConfig?.tag ?? 'latest', manifest.name).toBe('latest')
      expect(manifest.astryxVue?.canaryOnly ?? false, manifest.name).toBe(false)
    }
  })
})

describe('isSignatureLogConflict', () => {
  it('recognizes the transparency log 409', () => {
    expect(isSignatureLogConflict('TLOG_CREATE_ENTRY_ERROR: error creating tlog entry - (409)')).toBe(true)
  })

  it('leaves other publish failures to the caller', () => {
    expect(isSignatureLogConflict('npm error 403 Forbidden')).toBe(false)
    expect(isSignatureLogConflict('')).toBe(false)
  })
})
