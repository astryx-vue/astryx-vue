// @vitest-environment node
import { readFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { describe, expect, it } from 'vitest'

const css = readFileSync(resolve(dirname(fileURLToPath(import.meta.url)), '../../styles/timestamp.css'), 'utf8')

describe('timestamp link styles', () => {
  it('keeps the timestamp color and underlines only on hover under a hover-capable pointer', () => {
    expect(/\.astryx-timestamp__link \{[^}]*color: inherit;[^}]*text-decoration: none;/.exec(css)).not.toBeNull()
    expect(/@media \(hover: hover\) \{\s*\.astryx-timestamp__link:hover \{\s*text-decoration: underline;/.exec(css)).not.toBeNull()
  })
})
