import type { MenuFocus } from './useMenuFocus.js'
import type { MenuRegions } from './useMenuRegions.js'
import { useTypeahead } from '../composables/useTypeahead.js'
import { activateFocusedMenuItem, takeMenuActivationKey } from './menuItemRoles.js'

export interface MenuSurfaceKeysOptions {
  focusNav: MenuFocus
  regions: Pick<MenuRegions, 'moveDialogTab'>
  hasRegions: () => boolean
  closeMenu: () => void
}

export interface MenuSurfaceKeys {
  onKeydown: (event: KeyboardEvent) => void
  /** 菜单关上时清掉打字跳转攒下的字。 */
  resetTypeahead: () => void
}

/**
 * 菜单表面上的按键：Enter、空格激活聚焦的行，Tab 在顶栏、行和底栏之间走（没有顶栏底栏时关菜单），
 * 打字跳到以这些字开头的行，其余方向键交给行焦点导航。
 */
export function useMenuSurfaceKeys(options: MenuSurfaceKeysOptions): MenuSurfaceKeys {
  const { focusNav, regions } = options
  const typeahead = useTypeahead({
    getItemLabels: () => focusNav.getItems().map((row) => {
      const label = row.querySelector('.astryx-item__label')
      return label?.textContent ?? row.textContent ?? ''
    }),
    getCurrentIndex: () => {
      const active = typeof document !== 'undefined' ? document.activeElement : null
      return focusNav.getItems().findIndex(row => row === active || row.contains(active as Node))
    },
    onMatch: index => focusNav.focusItem(index),
  })

  function onKeydown(event: KeyboardEvent): void {
    if (!focusNav.ownsEvent(event)) {
      if (event.key === 'Tab' && options.hasRegions())
        regions.moveDialogTab(event, true)
      return
    }
    if (event.key === 'Enter' || event.key === ' ') {
      if (!takeMenuActivationKey(event))
        return
      activateFocusedMenuItem(event)
      return
    }
    if (event.key === 'Tab') {
      if (options.hasRegions())
        regions.moveDialogTab(event)
      else
        options.closeMenu()
      return
    }
    if (typeahead.onKeyDown(event)) {
      event.preventDefault()
      return
    }
    focusNav.handleKeyDown(event)
  }

  return { onKeydown, resetTypeahead: () => typeahead.reset() }
}
