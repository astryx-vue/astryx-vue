/**
 * @file switchFill.ts
 * @input Switch's native input, its track and its thumb
 * @output readFillInState and readThumbSizeInState: what the theme paints in
 *   a given state, read in place
 * @position Read by switchTouchVisuals.ts for the colour fade under a finger,
 *   and by switchTouchController.ts for the thumb's size before any press
 *
 * The track's fill and the thumb's size follow the input's `:checked`
 * (switch.css). The touch motion needs them in a state the switch is not in:
 * the input's checked state is swapped, the style read and the state swapped
 * back in the same task, so nothing paints in between and no event fires.
 */

function inState<T>(input: HTMLInputElement, isOn: boolean, read: () => T): T {
  const saved = input.checked
  input.checked = isOn
  try {
    return read()
  }
  finally {
    input.checked = saved
  }
}

/** The track's computed fill when the input's checked state is `isOn`. */
export function readFillInState(input: HTMLInputElement, track: HTMLElement, isOn: boolean): string {
  // A fill the controller holds inline is not the theme's: it steps aside too.
  const held = track.style.getPropertyValue('background-color')
  if (held !== '')
    track.style.removeProperty('background-color')
  try {
    return inState(input, isOn, () => getComputedStyle(track).backgroundColor)
  }
  finally {
    if (held !== '')
      track.style.setProperty('background-color', held)
  }
}

/**
 * The thumb's diameter the stylesheet sets (`--_switch-thumb-size`) when the
 * input's checked state is `isOn`, or null where it is not a px length.
 */
export function readThumbSizeInState(input: HTMLInputElement, thumb: HTMLElement, isOn: boolean): number | null {
  const value = inState(input, isOn, () => getComputedStyle(thumb).getPropertyValue('--_switch-thumb-size'))
  const themed = /^\s*(\d+(?:\.\d+)?|\.\d+)px\s*$/.exec(value)
  return themed ? Number(themed[1]) : null
}
