import type { InjectionKey, StyleValue } from 'vue'
import type { DropdownMenuContextValue } from './context.js'
import type { DropdownMenuOption } from './types.js'
import type { MenuRegions } from './useMenuRegions.js'

/** Values the menu frame reads. Root refs are unwrapped by `reactive`. */
export interface DropdownMenuFrameState {
  isSheet: boolean
  hasSheetIntent: boolean
  sheetOpen: boolean
  sheetLabel: string
  hasRegions: boolean
  isOpen: boolean
  isDrilled: boolean
  /** 这次关闭缩回到触发器：浮层自己的 CSS 退场不播。 */
  isShrinking: boolean
  hasOverflow: boolean
  regionFocus: boolean
  surfaceId: string
  dialogId: string
  dialogLabel: string
  menuRole: 'menu' | 'none'
  menuAriaLabel: string | undefined
  menuAriaLabelledBy: string | undefined
  menuDir: 'ltr' | 'rtl' | undefined
  forwardedAttrs: Record<string, unknown>
  menuBindings: Record<string, any>
  surfaceClass: any
  surfaceStyle: StyleValue
  placement: string
  teleportTarget: string | HTMLElement
  items: readonly DropdownMenuOption[] | undefined
  menuContext: DropdownMenuContextValue
  regions: MenuRegions
  setSurface: (element: unknown) => void
  setPopover: (element: unknown) => void
  setHeader: (element: unknown) => void
  setFooter: (element: unknown) => void
  setHost: (element: unknown) => void
  /** The sheet's exit finished playing: the menu may change how it presents. */
  onSheetSettled: () => void
  onSurfaceKeydown: (event: KeyboardEvent) => void
  onSurfaceFocus: (event: FocusEvent) => void
}

export const dropdownMenuFrameKey: InjectionKey<DropdownMenuFrameState> = Symbol('astryx-dropdown-menu-frame')
