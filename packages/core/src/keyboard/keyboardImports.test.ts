import fs from 'node:fs'
import path from 'node:path'
import { describe, expect, it } from 'vitest'

const SRC = path.resolve(__dirname, '..')

function resolveImport(from: string, specifier: string): string | null {
  if (!specifier.startsWith('.')) {
    return null
  }
  const base = path.resolve(path.dirname(from), specifier)
  for (const candidate of [`${base}.ts`, path.join(base, 'index.ts'), base]) {
    if (fs.existsSync(candidate) && fs.statSync(candidate).isFile()) {
      return candidate
    }
  }
  return null
}

/** Every module a module loads at run time, type-only imports left out. */
function runtimeGraph(entry: string): Set<string> {
  const seen = new Set<string>()
  const queue = [entry]
  const pattern = /^(?:import|export)\s+(?!type\b)[^'"]*?from\s+'([^']+)'/gm
  while (queue.length > 0) {
    const file = queue.pop()!
    if (seen.has(file)) {
      continue
    }
    seen.add(file)
    const source = fs.readFileSync(file, 'utf8')
    for (const match of source.matchAll(pattern)) {
      const next = resolveImport(file, match[1]!)
      if (next != null) {
        queue.push(next)
      }
    }
  }
  return seen
}

describe('keyboard module graph', () => {
  it('the keyboard height and its tap focus do not load the selection lock', () => {
    const lock = path.join(SRC, 'utils/selectionLock.ts')
    for (const entry of ['keyboard/keyboardHeight.ts', 'keyboard/tapFocus.ts', 'keyboard/keyboardTarget.ts']) {
      const graph = runtimeGraph(path.join(SRC, entry))
      expect(graph.has(lock), entry).toBe(false)
    }
  })
})
