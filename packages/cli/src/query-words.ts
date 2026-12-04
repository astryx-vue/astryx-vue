/**
 * The fewest words a name needs for a query to name it with one word misspelled: two words
 * apart read as plain language, so only a longer name, which plain language rarely spells out
 * whole, counts.
 */
const SPELLED_NAME_WORDS = 3

/**
 * Scores names by the words they share with a query. Exact spelling is handled
 * by the caller; this also reads PascalCase, spaces, dashes, and common word forms.
 * A longer name match outranks a shorter one, while an exact name remains highest.
 */
export function compoundNameScore(query: string, names: readonly string[]): number | null {
  const queryWords = nameWords(query)
  if (queryWords.length === 0)
    return null
  const queryCompact = queryWords.join('')
  let best: number | null = null

  for (const name of names) {
    const words = nameWords(name)
    if (words.length === 0)
      continue
    if (sameWords(queryWords, words))
      return 100

    const variants = words[0] === 'use' && words.length > 1 ? [words, words.slice(1)] : [words]
    for (const variant of variants) {
      const compact = variant.join('')
      if (variant.length > 1 && compact.length >= 4 && queryCompact.includes(compact))
        best = Math.max(best ?? 0, 90 + Math.min(variant.length, 6))
      else if (containsWords(queryWords, variant))
        best = Math.max(best ?? 0, 90 + Math.min(variant.length, 6))

      if (variant.length >= SPELLED_NAME_WORDS && spellsWithOneTypo(queryWords, variant))
        best = Math.max(best ?? 0, 90 + Math.min(variant.length, 6))

      const prefix = commonPrefixLength(queryWords, variant)
      if (prefix >= 3 && prefix < variant.length)
        best = Math.max(best ?? 0, 90 + Math.min(prefix, 6))
    }
  }
  return best
}

/**
 * Whether the query spells out every word of the name in order with at most one word
 * misspelled: it keeps its first letter and is one edit away (two for a long word), as in
 * `dropdown menu radio itm`.
 */
function spellsWithOneTypo(haystack: readonly string[], name: readonly string[]): boolean {
  for (let start = 0; start <= haystack.length - name.length; start++) {
    const run = haystack.slice(start, start + name.length)
    const wrong = name.flatMap((word, index) => run[index] === word ? [] : [index])
    if (wrong.length !== 1)
      continue
    const word = name[wrong[0]!]!
    const typed = run[wrong[0]!]!
    if (word.length >= 3 && typed[0] === word[0] && levenshtein(typed, word, true) <= (word.length >= 7 ? 2 : 1))
      return true
  }
  return false
}

/**
 * How many words a name carries beyond the query's, when it holds every word
 * of the query (`TimeInput` holds `time` with one extra word). Null when no
 * name holds them all, so `Timestamp` does not hold `time`.
 */
export function extraWordCount(query: string, names: readonly string[]): number | null {
  const queryWords = nameWords(query)
  if (queryWords.length === 0)
    return null
  let fewest: number | null = null
  for (const name of names) {
    const words = nameWords(name)
    if (queryWords.every(word => words.includes(word)))
      fewest = Math.min(fewest ?? Infinity, words.length - queryWords.length)
  }
  return fewest
}

/** The words of a name or query, lowercased: PascalCase, spaces, and dashes all split. */
export function splitWords(value: string): string[] {
  return value
    .replace(/([A-Z]+)([A-Z][a-z])/g, '$1 $2')
    .replace(/([a-z\d])([A-Z])/g, '$1 $2')
    .toLowerCase()
    .split(/[^a-z0-9\u4E00-\u9FFF]+/)
    .filter(Boolean)
}

export function nameWords(value: string): string[] {
  return splitWords(value).map(stemWord)
}

function sameWords(a: readonly string[], b: readonly string[]): boolean {
  return a.length === b.length && commonPrefixLength(a, b) === a.length
}

function containsWords(haystack: readonly string[], needle: readonly string[]): boolean {
  if (needle.length > haystack.length)
    return false
  for (let start = 0; start <= haystack.length - needle.length; start++) {
    if (sameWords(haystack.slice(start, start + needle.length), needle))
      return true
  }
  return false
}

function commonPrefixLength(a: readonly string[], b: readonly string[]): number {
  let length = 0
  while (length < a.length && length < b.length && a[length] === b[length])
    length++
  return length
}

/**
 * One conservative canonical form for the plurals and gerunds used in catalog
 * names. A past participle is left alone: it usually describes a state
 * (archived notes), not the action a catalog word names.
 */
export function stemWord(word: string): string {
  if (!/^[a-z0-9]+$/.test(word))
    return word
  let stem = word
  if (word.length > 4 && word.endsWith('ies')) {
    stem = `${word.slice(0, -3)}y`
  }
  else if (word.length > 3 && word.endsWith('s') && !/[siu]s$/.test(word)) {
    stem = /(?:[sxz]|ch|sh)es$/.test(word) ? word.slice(0, -2) : word.slice(0, -1)
  }
  if (stem.length > 5 && stem.endsWith('ing')) {
    stem = stem.slice(0, -3)
    if (/([b-df-hj-np-tv-z])\1$/.test(stem))
      stem = stem.slice(0, -1)
  }
  // "space"/"spacing" and "resize"/"resizing" need the same stem.
  if (stem.length > 4 && stem.endsWith('e'))
    stem = stem.slice(0, -1)
  return stem
}

/**
 * Edit distance. With `swaps`, two adjacent letters swapped count as one edit,
 * which is how a slip of the fingers (`dasbhoard`) reads to the person who made it.
 */
export function levenshtein(a: string, b: string, swaps = false): number {
  if (a === b)
    return 0
  if (Math.abs(a.length - b.length) > 4)
    return 99
  let beforePrevious: number[] = []
  let previous = Array.from({ length: b.length + 1 }, (_, index) => index)
  for (let i = 1; i <= a.length; i++) {
    const current = [i]
    for (let j = 1; j <= b.length; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1
      let value = Math.min(previous[j]! + 1, current[j - 1]! + 1, previous[j - 1]! + cost)
      if (swaps && i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1])
        value = Math.min(value, beforePrevious[j - 2]! + 1)
      current[j] = value
    }
    beforePrevious = previous
    previous = current
  }
  return previous[b.length]!
}
