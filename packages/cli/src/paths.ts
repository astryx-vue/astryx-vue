import { lstatSync, readlinkSync, realpathSync } from 'node:fs'
import { basename, dirname, isAbsolute, join, relative, resolve, sep } from 'node:path'
import { CliError } from './error.ts'

/** Linux's MAXSYMLINKS; a longer chain is treated as a loop. */
const MAX_SYMLINK_HOPS = 40

/**
 * Rejects a path that resolves outside the project root, including through a
 * symlink (dangling or not), or whose canonical location cannot be verified
 * (such as a symlink loop or unreadable directory). Every write this CLI
 * performs lands inside the project it was pointed at, and nowhere else.
 */
export function assertWithinProject(target: string, cwd: string): void {
  const root = resolve(cwd)
  const resolvedTarget = resolve(target)
  if (isOutside(root, resolvedTarget))
    throw outsideProject(resolvedTarget)

  try {
    const realRoot = realpathSync.native(root)
    const realTarget = canonicalPath(resolvedTarget)
    if (isOutside(realRoot, realTarget))
      throw outsideProject(realTarget)
  }
  catch (error) {
    if (error instanceof CliError)
      throw error
    const reason = error instanceof Error ? error.message : String(error)
    throw new CliError(
      `Invalid path "${target}": could not verify canonical path (${reason}).`,
      'ERR_PATH_TRAVERSAL',
      2,
    )
  }
}

export function toPosix(value: string): string {
  return value.split('\\').join('/')
}

function isOutside(root: string, target: string): boolean {
  const rel = relative(root, target)
  return rel !== '' && (rel === '..' || rel.startsWith(`..${sep}`) || isAbsolute(rel))
}

function canonicalPath(target: string, hops = 0): string {
  if (hops > MAX_SYMLINK_HOPS)
    throw new Error(`Too many symlinks: ${target}`)
  let stat: ReturnType<typeof lstatSync>
  try {
    stat = lstatSync(target)
  }
  catch (error) {
    const code = (error as NodeJS.ErrnoException).code
    if (code !== 'ENOENT' && code !== 'ENOTDIR')
      throw error
    const parent = dirname(target)
    if (parent === target)
      return target
    return join(canonicalPath(parent, hops), basename(target))
  }
  try {
    return realpathSync.native(target)
  }
  catch (error) {
    if (!stat.isSymbolicLink())
      throw error
  }
  const link = readlinkSync(target)
  return canonicalPath(
    resolve(realpathSync.native(dirname(target)), link),
    hops + 1,
  )
}

function outsideProject(path: string): CliError {
  return new CliError(
    `${path} is outside the project directory. Pass a path inside the project.`,
    'ERR_PATH_TRAVERSAL',
    2,
  )
}
