import { levenshtein } from './query-words.ts'

/** Factory names whose documentation lives on the corresponding composable page. */
const FACTORY_COMPOSABLES: Readonly<Record<string, string>> = {
  createAnimator: 'useAnimator',
  createDragToSnapPoints: 'useDragToSnapPoints',
  createPanGesture: 'usePanGesture',
}

/**
 * The composable page a `create…` name opens, including a slip of one or two
 * characters. An equally close pair is left unanswered rather than guessed.
 */
export function composableForFactory(query: string): string | null {
  const typed = query.trim().toLowerCase()
  if (!typed)
    return null
  const exact = Object.entries(FACTORY_COMPOSABLES).find(([factory]) => factory.toLowerCase() === typed)
  if (exact)
    return exact[1]

  const limit = typed.length >= 6 ? 2 : 1
  const near = Object.entries(FACTORY_COMPOSABLES)
    .map(([factory, composable]) => ({ composable, distance: levenshtein(typed, factory.toLowerCase(), true) }))
    .filter(candidate => candidate.distance <= limit)
    .sort((a, b) => a.distance - b.distance)
  if (near.length === 0 || near[0]!.distance === near[1]?.distance)
    return null
  return near[0]!.composable
}
