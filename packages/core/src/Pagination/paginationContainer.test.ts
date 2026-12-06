import { afterEach, describe, expect, it, vi } from 'vitest'
import { findPaginationContainer } from './paginationContainer.js'

function stubContainers(containers: Map<Element, { containerType: string, containerName: string }>): void {
  vi.spyOn(window, 'getComputedStyle').mockImplementation((element: Element) =>
    (containers.get(element) ?? { containerType: 'normal', containerName: 'none' }) as unknown as CSSStyleDeclaration)
}

describe('findPaginationContainer', () => {
  afterEach(() => {
    vi.restoreAllMocks()
    document.body.innerHTML = ''
  })

  it('measures the nearest astryx-pagination size container above the root', () => {
    const row = document.createElement('div')
    const wrapper = document.createElement('div')
    const root = document.createElement('nav')
    wrapper.append(root)
    row.append(wrapper)
    document.body.append(row)
    stubContainers(new Map([
      [root, { containerType: 'normal', containerName: 'astryx-pagination' }],
      [wrapper, { containerType: 'inline-size', containerName: 'other' }],
      [row, { containerType: 'inline-size', containerName: 'astryx-pagination' }],
    ]))

    expect(findPaginationContainer(root)).toBe(row)
  })

  it('measures the root itself when it is the container', () => {
    const root = document.createElement('nav')
    document.body.append(root)
    stubContainers(new Map([[root, { containerType: 'inline-size', containerName: 'astryx-pagination' }]]))

    expect(findPaginationContainer(root)).toBe(root)
  })

  it('falls back to the root when no container is known', () => {
    const root = document.createElement('nav')
    document.body.append(root)

    expect(findPaginationContainer(root)).toBe(root)
  })
})
