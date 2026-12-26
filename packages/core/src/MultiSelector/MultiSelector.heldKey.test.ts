import { describe, expect, it, vi } from 'vitest'
import { applyMultiSelectorKey } from './multiSelectorKeyboard.js'

describe('multiSelector held-key auto-repeat guard', () => {
  it.each(['Enter', ' '] as const)('ignores repeated %s without toggling or opening', (key) => {
    const toggleValue = vi.fn()
    const commitCreate = vi.fn()
    const open = vi.fn()
    const preventDefault = vi.fn()

    applyMultiSelectorKey(
      { key, repeat: true, target: document.createElement('button'), preventDefault } as unknown as KeyboardEvent,
      {
        canActivate: true,
        searchable: false,
        isOpen: true,
        activeIndex: 0,
        createQuery: null,
        selectedCount: 0,
        optionAt: () => ({ value: 'a' }),
        open,
        close: vi.fn(),
        highlightNext: vi.fn(),
        highlightPrevious: vi.fn(),
        highlightFirst: vi.fn(),
        highlightLast: vi.fn(),
        jumpToMatch: vi.fn(),
        toggleValue,
        commitCreate,
        clearSelection: vi.fn(),
        focusTrigger: vi.fn(),
      },
    )

    expect(preventDefault).toHaveBeenCalledTimes(1)
    expect(toggleValue).not.toHaveBeenCalled()
    expect(commitCreate).not.toHaveBeenCalled()
    expect(open).not.toHaveBeenCalled()
  })
})
