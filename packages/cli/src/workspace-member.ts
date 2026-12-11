import { existsSync, readFileSync } from 'node:fs'
import { join, relative, sep } from 'node:path'

/** A name npm accepts for a package, so it is safe to put in a shell command. */
const NPM_PACKAGE_NAME = /^(?:@[a-z0-9~-][a-z0-9._~-]*\/)?[a-z0-9~-][a-z0-9._~-]*$/

export function isValidPackageName(name: string | undefined): name is string {
  return name !== undefined && name.length <= 214 && NPM_PACKAGE_NAME.test(name)
}

/** The folder patterns a workspace root lists: `pnpm-workspace.yaml` packages, else `package.json` workspaces. */
function workspacePatterns(root: string, workspaces: unknown): string[] {
  const file = join(root, 'pnpm-workspace.yaml')
  if (existsSync(file))
    return pnpmPackagePatterns(readFileSync(file, 'utf8'))
  if (Array.isArray(workspaces))
    return workspaces.filter((item): item is string => typeof item === 'string')
  const packages = (workspaces as { packages?: unknown } | undefined)?.packages
  return Array.isArray(packages) ? packages.filter((item): item is string => typeof item === 'string') : []
}

/** The `packages:` list of a pnpm-workspace.yaml, read line by line. */
function pnpmPackagePatterns(yaml: string): string[] {
  const patterns: string[] = []
  let inPackages = false
  for (const line of yaml.split(/\r?\n/)) {
    if (/^packages\s*:/.test(line)) {
      inPackages = true
      continue
    }
    if (!inPackages)
      continue
    const item = /^\s+-(.*)$/.exec(line)
    if (item)
      patterns.push(item[1]!.split(' #')[0]!.trim().replace(/^(['"])(.*)\1$/, '$2'))
    else if (/^\S/.test(line))
      inPackages = false
  }
  return patterns
}

function globToRegExp(pattern: string): RegExp {
  const body = pattern
    .replace(/^\.\//, '')
    .replace(/\/+$/, '')
    .split('/')
    .map(part => part === '**' ? '.*' : part.replace(/[.+^${}()|[\]\\]/g, '\\$&').replace(/\*/g, '[^/]*'))
    .join('/')
  return new RegExp(`^${body}$`)
}

/**
 * True when `packageDir` is one of the packages the workspace at `root` lists:
 * it matches a pattern and no `!` pattern excludes it. The root itself is not a member.
 */
export function isWorkspaceMember(root: string, workspaces: unknown, packageDir: string): boolean {
  const path = relative(root, packageDir).split(sep).join('/')
  if (path === '' || path.startsWith('..'))
    return false
  const patterns = workspacePatterns(root, workspaces)
  const included = patterns.filter(item => !item.startsWith('!')).some(item => globToRegExp(item).test(path))
  const excluded = patterns.filter(item => item.startsWith('!')).some(item => globToRegExp(item.slice(1)).test(path))
  return included && !excluded
}
