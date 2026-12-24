// @vitest-environment node
import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'

describe('selector ghost/secondary press paint without scale', () => {
  const press = readFileSync('packages/core/styles/selector-press.css', 'utf8')

  it('never scales ghost or secondary triggers on press', () => {
    expect(press).not.toContain('transform: scale(')
    expect(press).not.toContain('--_astryx-press-scale')
    expect(press).toContain('--astryx-color-overlay-pressed')
    expect(press).toContain('background-image: var(--_press-paint-image)')
  })

  it('reserves the full coarse-pointer start reorder handle track width in ListInput', () => {
    const listInput = readFileSync('packages/core/styles/list-input.css', 'utf8')
    expect(listInput).toContain('--_list-input-touch-start-track: max(var(--_list-input-handle-room), calc(var(--_list-input-handle-room) + var(--_list-input-touch-centre) - var(--astryx-spacing-1, 4px)))')
    expect(listInput).toContain('grid-template-columns: var(--_list-input-touch-start-track) minmax(0, 1fr)')
  })
})
