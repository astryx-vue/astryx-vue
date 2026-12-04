import { describe, expect, it } from 'vitest'
import { createKeyedLoads } from './keyedLoads'

const settle = (): Promise<void> => new Promise(resolve => setTimeout(resolve, 0))

describe('createKeyedLoads', () => {
  it('runs at most one load per key and keeps a loaded value', async () => {
    const loads = createKeyedLoads<string>()
    let runs = 0
    const run = async (): Promise<string> => {
      runs += 1
      return 'value'
    }
    loads.load('a', run)
    loads.load('a', run)
    expect(loads.get('a')?.status).toBe('loading')
    await settle()
    expect(loads.get('a')).toEqual({ status: 'loaded', value: 'value' })
    loads.load('a', run)
    expect(runs).toBe(1)
  })

  it('loads a failed key again, and fails a loader that throws before it returns', async () => {
    const loads = createKeyedLoads<string>()
    loads.load('a', () => {
      throw new Error('sync')
    })
    await settle()
    expect(loads.get('a')?.status).toBe('failed')
    loads.load('a', async () => 'again')
    await settle()
    expect(loads.get('a')).toEqual({ status: 'loaded', value: 'again' })
  })

  it('aborts and forgets a load in flight on release, and ignores its late result', async () => {
    const loads = createKeyedLoads<string>()
    let signal!: AbortSignal
    let resolve!: (value: string) => void
    loads.load('a', (next) => {
      signal = next
      return new Promise((done) => {
        resolve = done
      })
    })
    const version = loads.version.value
    loads.release('a')
    expect(signal.aborted).toBe(true)
    expect(loads.get('a')).toBeUndefined()
    expect(loads.version.value).toBeGreaterThan(version)
    resolve('late')
    await settle()
    expect(loads.get('a')).toBeUndefined()
  })
})
