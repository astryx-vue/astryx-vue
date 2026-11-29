import { describe, expect, it } from 'vitest'
import { packageOf, renderCoverage } from '../scripts/coverage-summary.mjs'

function metrics(covered: number, total: number) {
  return {
    statements: { covered, total },
    branches: { covered, total },
    functions: { covered, total },
    lines: { covered, total },
  }
}

describe('coverage summary', () => {
  it('finds the package a file belongs to', () => {
    expect(packageOf('/repo/packages/core/src/Button/Button.vue')).toBe('core')
    expect(packageOf('C:\\repo\\packages\\lab\\src\\x.ts')).toBe('lab')
    expect(packageOf('/repo/scripts/x.mjs')).toBeNull()
  })

  it('writes the total and a row per package', () => {
    const report = renderCoverage({
      'total': metrics(3, 4),
      '/repo/packages/core/src/a.ts': metrics(1, 2),
      '/repo/packages/core/src/b.ts': metrics(1, 1),
      '/repo/packages/lab/src/c.ts': metrics(1, 1),
    })
    expect(report).toContain('| **全部** | 75.0% | 75.0% | 75.0% | 75.0% |')
    expect(report).toContain('| `core` | 66.7% | 66.7% | 66.7% | 66.7% |')
    expect(report).toContain('| `lab` | 100.0% | 100.0% | 100.0% | 100.0% |')
  })

  it('writes a dash for a metric with nothing to cover', () => {
    expect(renderCoverage({ total: metrics(0, 0) })).toContain('| **全部** | — | — | — | — |')
  })
})
