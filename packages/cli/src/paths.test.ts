import { mkdir, mkdtemp, rm, symlink } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import { CliError } from './error.ts'
import { assertWithinProject } from './paths.ts'

async function withDirs(run: (root: string, outside: string) => Promise<void>): Promise<void> {
  const root = await mkdtemp(join(tmpdir(), 'astryx-vue-paths-root-'))
  const outside = await mkdtemp(join(tmpdir(), 'astryx-vue-paths-out-'))
  try {
    await run(root, outside)
  }
  finally {
    await rm(root, { recursive: true, force: true })
    await rm(outside, { recursive: true, force: true })
  }
}

function captureError(fn: () => void): CliError | null {
  try {
    fn()
    return null
  }
  catch (error) {
    if (error instanceof CliError)
      return error
    throw error
  }
}

describe('assertWithinProject', () => {
  it('allows existing and nested non-existent paths inside the project', async () => {
    await withDirs(async (root) => {
      await mkdir(join(root, 'src'))
      expect(() => assertWithinProject(join(root, 'src'), root)).not.toThrow()
      expect(() => assertWithinProject(join(root, 'src/pages/NewPage.vue'), root)).not.toThrow()
    })
  })

  it('rejects lexical traversal outside the project', async () => {
    await withDirs(async (root, outside) => {
      for (const target of [join(root, '..', 'escape.vue'), join(outside, 'escape.vue')]) {
        const error = captureError(() => assertWithinProject(target, root))
        expect(error?.code).toBe('ERR_PATH_TRAVERSAL')
        expect(error?.exitCode).toBe(2)
      }
    })
  })

  it('rejects symlinks and dangling symlinks pointing outside the project', async () => {
    await withDirs(async (root, outside) => {
      await symlink(outside, join(root, 'link-dir'))
      await symlink(join(outside, 'missing-dir'), join(root, 'dangling-dir'))
      await symlink(join(outside, 'missing.vue'), join(root, 'dangling.vue'))

      for (const target of [
        join(root, 'link-dir/Page.vue'),
        join(root, 'dangling-dir/Page.vue'),
        join(root, 'dangling.vue'),
      ]) {
        const error = captureError(() => assertWithinProject(target, root))
        expect(error?.code).toBe('ERR_PATH_TRAVERSAL')
        expect(error?.exitCode).toBe(2)
      }
    })
  })

  it('fails closed on symlink loops at the target or in a parent directory', async () => {
    await withDirs(async (root) => {
      await symlink('loop', join(root, 'loop'))
      await symlink('b', join(root, 'a'))
      await symlink('a', join(root, 'b'))

      for (const target of [
        join(root, 'loop'),
        join(root, 'loop/Page.vue'),
        join(root, 'a'),
        join(root, 'a/Page.vue'),
      ]) {
        const error = captureError(() => assertWithinProject(target, root))
        expect(error?.code).toBe('ERR_PATH_TRAVERSAL')
        expect(error?.exitCode).toBe(2)
      }
    })
  })

  it('fails closed when canonicalization cannot resolve the project root', async () => {
    const missingRoot = join(tmpdir(), `astryx-vue-paths-missing-${Date.now()}`)
    const error = captureError(() => assertWithinProject(join(missingRoot, 'Page.vue'), missingRoot))
    expect(error?.code).toBe('ERR_PATH_TRAVERSAL')
    expect(error?.exitCode).toBe(2)
  })
})
