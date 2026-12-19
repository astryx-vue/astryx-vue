import type { Suggestion } from '../error.ts'
import { composableForFactory } from '../factory-composables.ts'
import { levenshtein } from '../query-words.ts'
import { BINARY, COMMANDS } from '../spec.ts'

/** Words from other command lines that name a command here, and the words that follow them. */
interface Alias {
  /** The command and options that do the job, without the rest of the typed words. */
  run: string
  /** Whether the typed words after the alias still belong to the run. */
  keepsRest: boolean
}

const ALIASES: Record<string, Alias> = {
  components: { run: 'component --list', keepsRest: false },
  composables: { run: 'composable --list', keepsRest: false },
  templates: { run: 'template --list', keepsRest: false },
  topics: { run: 'docs --list', keepsRest: false },
  guides: { run: 'docs --list', keepsRest: false },
  list: { run: 'component --list', keepsRest: false },
  ls: { run: 'component --list', keepsRest: false },
  hook: { run: 'composable', keepsRest: true },
  hooks: { run: 'composable --list', keepsRest: false },
  props: { run: 'component', keepsRest: true },
  info: { run: 'component', keepsRest: true },
  show: { run: 'component', keepsRest: true },
  doc: { run: 'docs', keepsRest: true },
  guide: { run: 'docs', keepsRest: true },
  find: { run: 'search', keepsRest: true },
  query: { run: 'search', keepsRest: true },
  lookup: { run: 'search', keepsRest: true },
  migrate: { run: 'upgrade', keepsRest: true },
  update: { run: 'upgrade', keepsRest: true },
  check: { run: 'doctor', keepsRest: true },
  lint: { run: 'doctor', keepsRest: true },
  validate: { run: 'doctor', keepsRest: true },
  setup: { run: 'init', keepsRest: true },
  icon: { run: 'docs guide/icons', keepsRest: false },
  icons: { run: 'docs guide/icons', keepsRest: false },
}

/**
 * The command names a typo of the word could be: one edit away for a word of up to four
 * letters, two for a longer one, two swapped letters counting as one edit. A looser likeness
 * is no typo, and naming it would send a reader to a command they did not mean.
 */
function nearNames(word: string): string[] {
  const typed = word.toLowerCase()
  const allowed = typed.length <= 4 ? 1 : 2
  return COMMANDS
    .map(command => ({ name: command.name, distance: levenshtein(typed, command.name.toLowerCase(), true) }))
    .filter(item => item.distance <= allowed)
    .sort((a, b) => a.distance - b.distance)
    .slice(0, 3)
    .map(item => item.name)
}

/**
 * The commands a typed word that is no command points to: the other tool's word for it, a
 * command it starts, or a command it is a typo of. A word that is none of these gets the help
 * (in the form the reader asked for), never a list of every command.
 */
export function unknownCommandHints(name: string, rest: readonly string[], json = false): Suggestion[] {
  const factory = composableForFactory(name)
  if (factory)
    return [{ name: `${BINARY} composable ${factory}`, reason: 'do this instead' }]
  const alias = ALIASES[name.toLowerCase()]
  if (alias) {
    const run = [BINARY, alias.run, ...(alias.keepsRest ? rest : [])].join(' ')
    return [{ name: run, reason: 'do this instead' }]
  }
  const starts = name.length > 0 ? COMMANDS.filter(command => command.name.startsWith(name)).map(command => command.name) : []
  const names = starts.length > 0 ? starts : nearNames(name)
  if (names.length > 0)
    return names.map(command => ({ name: command, reason: 'similar name' }))
  return [{ name: [BINARY, '--help', ...(json ? ['--json'] : [])].join(' '), reason: 'do this instead' }]
}
