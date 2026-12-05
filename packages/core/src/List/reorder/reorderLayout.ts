/**
 * @file reorderLayout.ts
 * @input What a List and its rows know of themselves: their edge, density,
 *   markers and end content, and the reorderable's `handle` option
 * @output `reorderRowLayout` and `reorderListLayout`: where each row's handle
 *   sits, and the attributes list-reorder.css lays the rows and the list out
 *   by
 * @position List reorder internals. The session carries them as `rowLayout`
 *   and `listLayout`, so a List without `reorderable` loads none of them.
 *   ListItem and List apply what they return
 */
import type { ListReorderHandleProps, ReorderListFacts, ReorderRowFacts, ReorderRowLayout } from './reorderTypes.js'

type HandleOptions = ReorderRowFacts['handle']

function placementOf(handle: HandleOptions): NonNullable<ListReorderHandleProps['placement']> {
  return handle?.placement === 'start' ? 'start' : 'end'
}

function isAlwaysVisibleOf(handle: HandleOptions): boolean {
  return (handle?.revealBehavior ?? 'always') === 'always'
}

/** Rows that reach their container's padding edge keep their handles in them. */
function reachesPadding(edge: ReorderRowFacts['edge']): boolean {
  return edge === 'outset' || edge === 'bleed'
}

const REVEALING_ROW: Readonly<Record<string, string>> = { class: 'astryx-reveal' }
const ROOM_AT_START: Readonly<Record<string, string>> = { 'data-reorder-room': 'start' }
const ROOM_AFTER_MARKER: Readonly<Record<string, string>> = { 'data-reorder-room': 'marker' }
const NO_ATTRS: Readonly<Record<string, string>> = {}

/** Where a List row's handle sits, and the row's own attributes for it. */
export function reorderRowLayout({ edge, handle, hasHandle, hasMarker, hasEndContent }: ReorderRowFacts): ReorderRowLayout {
  const placement = placementOf(handle)
  const isAtStart = placement === 'start'
  const isAlwaysVisible = isAlwaysVisibleOf(handle)
  // A handle cannot hang after a list marker, which it would cover, or in a
  // row that reaches the container's padding edge, where nothing keeps it.
  const isAfterMarker = isAtStart && hasMarker
  const isInRow = isAfterMarker || reachesPadding(edge)
  let rowAttrs = NO_ATTRS
  if (hasHandle)
    rowAttrs = isAlwaysVisible ? NO_ATTRS : REVEALING_ROW
  else if (isAfterMarker)
    rowAttrs = ROOM_AFTER_MARKER
  else if (isAtStart)
    rowAttrs = ROOM_AT_START
  return {
    placement,
    isAlwaysVisible,
    isInRow,
    isInEndSlot: !isAtStart && isAlwaysVisible && hasEndContent,
    rowAttrs,
  }
}

/**
 * The List's own attributes while it reorders. `data-reorder-handle` names
 * the handles' edge. `data-reorder-shown` says when the handles take a place
 * in their rows: `always`, or only where the primary pointer is coarse. The
 * rows read both for the room a row without a handle keeps.
 * `data-reorder-gutter` names the room hanging handles take beside the rows'
 * text, by the rows' own inset.
 */
export function reorderListLayout({ edge, density, handle, hasMarkers }: ReorderListFacts): Readonly<Record<string, string>> {
  const placement = placementOf(handle)
  // Under `outset` and `bleed` the handles sit in their rows, so a row that
  // stays put keeps their room whenever they show.
  const sitsInRows = isAlwaysVisibleOf(handle) || reachesPadding(edge)
  // Rows after a marker keep their handles in them too, so the list keeps no
  // room for them.
  const hangs = !sitsInRows && !(placement === 'start' && hasMarkers)
  const attrs: Record<string, string> = {
    'data-reorder-handle': placement,
    'data-reorder-shown': sitsInRows ? 'always' : 'coarse',
  }
  if (hangs)
    attrs['data-reorder-gutter'] = edge === 'flush' ? 'flush' : density === 'spacious' ? 'spacious' : 'padded'
  return attrs
}
