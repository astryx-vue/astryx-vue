import { existsSync, readFileSync } from 'node:fs'
import { homedir } from 'node:os'
import { dirname, join, resolve } from 'node:path'
import { importedSpecifiers } from './template-imports.ts'
import { isValidPackageName, isWorkspaceMember } from './workspace-member.ts'

type Manager = 'pnpm' | 'yarn' | 'bun' | 'npm'

interface Manifest {
  name?: string
  workspaces?: unknown
  dependencies?: Record<string, string>
  devDependencies?: Record<string, string>
  peerDependencies?: Record<string, string>
}

/**
 * What a project needs before the copied file compiles: the packages its imports
 * name, minus the ones the receiving package, or the workspace root above it,
 * already lists. The receiving package is the nearest one at or above the folder
 * the file is written to, so a template copied to `apps/web/src` from the
 * workspace root is judged by `apps/web`. A missing manifest means the check
 * did not run. The install command is filtered to the receiving package when it
 * is a listed member of a workspace with a valid package name, so it does not
 * add the dependency to the root.
 */
export function analyzeTemplateNeeds(source: string, cwd: string, targetDir: string = cwd): {
  missingPackages: string[]
  installCommand: string | null
  notes: string[]
  notesZh: string[]
} {
  const receiver = findReceivingPackage(targetDir) ?? (readManifest(cwd) ? resolve(cwd) : null)
  const own = receiver ? readManifest(receiver) : null
  if (!receiver || !own) {
    return {
      missingPackages: [],
      installCommand: null,
      notes: ['No package.json in this directory, so the package check did not run.'],
      notesZh: ['当前目录没有 package.json，所以没有检查依赖。'],
    }
  }
  const workspaceRoot = findWorkspaceRoot(receiver)
  const rootManifest = workspaceRoot && workspaceRoot !== receiver ? readManifest(workspaceRoot) : null
  const isMember = workspaceRoot !== null && rootManifest !== null && isWorkspaceMember(workspaceRoot, rootManifest.workspaces, receiver)
  const declared = new Set([...declaredNames(own), ...(isMember && rootManifest ? declaredNames(rootManifest) : [])])
  const missing = importedPackages(source).filter(name => !declared.has(name))
  const manager = packageManager(receiver, workspaceRoot)
  return {
    missingPackages: missing,
    installCommand: missing.length > 0 ? installCommand(manager, missing, isMember && isValidPackageName(own.name) ? own.name : undefined) : null,
    notes: [],
    notesZh: [],
  }
}

export function importedPackages(source: string): string[] {
  const names = new Set<string>()
  for (const specifier of importedSpecifiers(source)) {
    if (specifier.startsWith('.') || specifier.startsWith('node:'))
      continue
    names.add(packageRoot(specifier))
  }
  return [...names].sort()
}

function packageRoot(specifier: string): string {
  const parts = specifier.split('/')
  return specifier.startsWith('@') ? parts.slice(0, 2).join('/') : (parts[0] ?? specifier)
}

function readManifest(dir: string): Manifest | null {
  const path = join(dir, 'package.json')
  if (!existsSync(path))
    return null
  try {
    return JSON.parse(readFileSync(path, 'utf8')) as Manifest
  }
  catch {
    return null
  }
}

function declaredNames(manifest: Manifest): string[] {
  return [
    ...Object.keys(manifest.dependencies ?? {}),
    ...Object.keys(manifest.devDependencies ?? {}),
    ...Object.keys(manifest.peerDependencies ?? {}),
  ]
}

/** The nearest folder at or above `dir` that has a package.json; null when none does. */
function findReceivingPackage(dir: string): string | null {
  const home = resolve(homedir())
  for (let current = resolve(dir); current !== home; current = dirname(current)) {
    if (existsSync(join(current, 'package.json')))
      return current
    if (dirname(current) === current)
      return null
  }
  return null
}

/** The nearest folder at or above `cwd` that declares workspaces; null for a standalone project. */
function findWorkspaceRoot(cwd: string): string | null {
  const home = resolve(homedir())
  for (let dir = resolve(cwd); dir !== home; dir = dirname(dir)) {
    if (existsSync(join(dir, 'pnpm-workspace.yaml')) || readManifest(dir)?.workspaces !== undefined)
      return dir
    if (dirname(dir) === dir)
      return null
  }
  return null
}

/** The manager whose lockfile sits in the package, or in the workspace root that owns the install. */
function packageManager(cwd: string, workspaceRoot: string | null): Manager {
  for (const dir of [cwd, ...(workspaceRoot ? [workspaceRoot] : [])]) {
    if (existsSync(join(dir, 'pnpm-lock.yaml')))
      return 'pnpm'
    if (existsSync(join(dir, 'yarn.lock')))
      return 'yarn'
    if (existsSync(join(dir, 'bun.lockb')) || existsSync(join(dir, 'bun.lock')))
      return 'bun'
  }
  return 'npm'
}

/** `member` is the receiving package's name when it sits below a workspace root. */
function installCommand(manager: Manager, packages: string[], member: string | undefined): string {
  const list = packages.join(' ')
  if (!member)
    return `${manager} add ${list}`
  switch (manager) {
    case 'pnpm': return `pnpm --filter ${member} add ${list}`
    case 'yarn': return `yarn workspace ${member} add ${list}`
    case 'npm': return `npm add -w ${member} ${list}`
    // bun has no filter by package name; run it from the receiving package's folder.
    case 'bun': return `bun add ${list}`
  }
}
