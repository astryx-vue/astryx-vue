/**
 * @file ownColors.ts
 * @input One theme's tokens and resolved adaptation rules
 * @output ownColorRules: Core's own color values, declared again on the
 *   wrapper of a theme that sets Core color tokens
 * @position Read by themeCss.ts. Pure; safe on the server.
 *
 * A nested Theme inherits every token it does not set. For a theme that sets
 * no color, that keeps the colors around it, as intended. A theme that sets
 * some of Core's color tokens, though, would mix its own values with the
 * surrounding theme's for the rest: an outer dark theme's text color on the
 * nested theme's light surface. So such a theme declares Core's own value of
 * every color token again on its wrapper, in the lowest layer: its own values
 * (and a theme package's for the same name) still win, and the `light-dark()`
 * defaults resolve in the nested Theme's own color mode. An outer theme's
 * syntax colors stop there too, unless the theme brings its own.
 */

import type { ResolvedThemeAdaptationRule } from './adaptationTypes.js'
import { DIFF_SYNTAX_TOKEN_KEYS, SYNTAX_TOKEN_KEYS } from '../Code/syntaxTheme.js'
import { colorDefaults } from '../palette/colorDefaults.js'
import { tokenRule } from './componentStyles.js'
import { normalizeTokenName, prefixTokenReferences } from './tokenName.js'

/** Core's color tokens with their own values, written as CSS. */
const CORE_COLORS: Readonly<Record<string, string>> = Object.fromEntries(
  Object.entries(colorDefaults)
    .filter(([name]) => name.startsWith('--color-'))
    .map(([name, value]) => [normalizeTokenName(name), prefixTokenReferences(value)]),
)

/** The code block tokens a theme's syntax palette writes. Every reader has a fallback. */
const SYNTAX_TOKENS: readonly string[] = [
  '--astryx-code-block-background',
  '--astryx-code-block-border',
  ...[...SYNTAX_TOKEN_KEYS, ...DIFF_SYNTAX_TOKEN_KEYS]
    .filter(key => key !== 'background')
    .map(key => `--astryx-code-syntax-${key}`),
]

function setsCoreColor(tokens: Readonly<Record<string, string>> | undefined): boolean {
  return Object.keys(tokens ?? {}).some(name => name in CORE_COLORS)
}

/** Whether a theme sets a Core color token, at its root or in an adaptation rule. */
export function setsCoreColors(
  tokens: Readonly<Record<string, string>>,
  adaptationRules: readonly ResolvedThemeAdaptationRule[] | undefined,
): boolean {
  return setsCoreColor(tokens) || (adaptationRules ?? []).some(rule => setsCoreColor(rule.tokens))
}

/**
 * Rules that declare Core's own color values on the token scope, plus
 * `initial` for the syntax tokens when the theme has no syntax palette of its
 * own, so code falls back to Core's syntax colors. Empty for a theme that
 * sets no Core color token.
 */
export function ownColorRules(
  scope: string,
  tokens: Readonly<Record<string, string>>,
  adaptationRules: readonly ResolvedThemeAdaptationRule[] | undefined,
  hasSyntax: boolean,
): string[] {
  if (!setsCoreColors(tokens, adaptationRules))
    return []
  const declarations: Record<string, string> = { ...CORE_COLORS }
  if (!hasSyntax) {
    for (const name of SYNTAX_TOKENS)
      declarations[name] = 'initial'
  }
  return tokenRule(scope, declarations, '')
}
