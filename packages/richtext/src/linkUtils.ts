// Copyright (c) Meta Platforms, Inc. and affiliates.

/**
 * @file linkUtils.ts
 * @input Uses only the DOM URL constructor (guarded via try/catch for SSR/edge).
 * @output Exports `sanitizeUrl`, `validateUrl`, and the URL/email matcher regexes
 *   used by the AutoLink wiring.
 * @position @astryxdesign/richtext helper shared by RichTextEditorToolbar (link
 *   button) and the AutoLink matchers in RichTextEditor. Kept dependency-free so
 *   both can import it without pulling in extra `@lexical/*` surface.
 *
 * SYNC: When modified, update:
 * - /packages/richtext/src/RichTextEditorToolbar.tsx (link button)
 * - /packages/richtext/src/RichTextEditor.tsx (AutoLink matchers)
 * - /packages/richtext/src/RichTextEditor.test.tsx (tests)
 * - /packages/richtext/src/RichTextEditor.doc.mjs (link docs)
 * - /packages/richtext/src/index.ts (exports / barrel)
 *
 * NOTE: Mirrors the Lexical playground's url.ts (`sanitizeUrl` / `validateUrl`
 * / `URL_REGEX` / `EMAIL_REGEX`). Sanitization is the security-critical part:
 * it blocks `javascript:`, `data:`, and other non-http(s)/mailto/tel schemes
 * from being written into a LinkNode's href, so an inserted link can never
 * smuggle in an executable URL.
 */

/**
 * Schemes a link is allowed to carry. Anything else (notably `javascript:`,
 * `data:`, `vbscript:`) is rejected by {@link validateUrl} and coerced to
 * `about:blank` by {@link sanitizeUrl}, so a malicious paste can't produce a
 * clickable code-execution link.
 */
const SAFE_PROTOCOLS = new Set(['http:', 'https:', 'mailto:', 'tel:'])

/** Matches a scheme prefix like `https:` / `mailto:` at the start of a string. */
const HAS_SCHEME = /^[a-z][a-z0-9+.-]*:/i

/**
 * Matches a bare URL for AutoLink. Adapted from the Lexical playground.
 * Intentionally permissive on path/query so real-world URLs linkify.
 */
export const URL_MATCHER
  = /((https?:\/\/(www\.)?)|(www\.))[-\w@:%.+~#=]{1,256}\.[a-zA-Z0-9()]{1,6}\b([-\w()@:%+.~#?&/=]*)/

/**
 * Matches a bare email address for AutoLink (rendered as a `mailto:` link).
 * An unquoted local part starts only at the text start, after whitespace, or
 * after one of `<>()[]\,;:@"`. A quoted local part ends at the next quote or
 * line break. Each run is read once, so matching time stays linear.
 */
export const EMAIL_MATCHER
  = /((?<![^<>()[\]\\,;:\s@"])[^<>()[\]\\.,;:\s@"]+(\.[^<>()[\]\\.,;:\s@"]+)*|("[^"\r\n]+"))@((\[\d{1,3}\.\d{1,3}\.\d{1,3}\.\d{1,3}\])|(([a-z\-0-9]+\.)+[a-z]{2,}))/i

/**
 * A host with a port also looks like a scheme (`example.com:`).
 * The host needs a dot or is `localhost`, so `tel:911` keeps its scheme.
 */
const HOST_WITH_PORT = /^(?:localhost|[a-z0-9-]+(?:\.[a-z0-9-]+)+):\d{1,5}(?:[/?#]|$)/i

/** Prepend a default `https://` scheme to a bare host so it parses as absolute. */
function withDefaultScheme(url: string): string {
  return HAS_SCHEME.test(url) && !HOST_WITH_PORT.test(url) ? url : `https://${url}`
}

/**
 * Return a safe href for `url`, or `'about:blank'` if it can't be parsed or uses
 * a disallowed scheme. A scheme-less input like `example.com` is treated as
 * `https://example.com`. Use this before writing any user-supplied string into
 * a link's href.
 */
export function sanitizeUrl(url: string): string {
  const trimmed = url.trim()
  if (trimmed === '') {
    return 'about:blank'
  }
  try {
    const parsed = new URL(withDefaultScheme(trimmed))
    if (!SAFE_PROTOCOLS.has(parsed.protocol.toLowerCase())) {
      return 'about:blank'
    }
    return parsed.href
  }
  catch {
    return 'about:blank'
  }
}

/**
 * Whether `url` is a well-formed, safe (http/https/mailto/tel) URL. Used to
 * decide whether an entered link value is acceptable before dispatching the
 * toggle-link command. Shares the {@link SAFE_PROTOCOLS} allowlist with
 * {@link sanitizeUrl} so the two never disagree.
 */
export function validateUrl(url: string): boolean {
  const trimmed = url.trim()
  if (trimmed === '') {
    return false
  }
  try {
    const parsed = new URL(withDefaultScheme(trimmed))
    return SAFE_PROTOCOLS.has(parsed.protocol.toLowerCase())
  }
  catch {
    return false
  }
}

// 相对地址按这个基址解析，读出来就是 https。
const RELATIVE_TARGET_BASE = 'https://relative.invalid/'

/**
 * `url` 原样作为链接目标时协议是否被允许：协议在 {@link SAFE_PROTOCOLS} 里的绝对地址，
 * 或相对地址（`/path`、`#anchor`）。用 URL 解析器按浏览器的读法读协议，协议里夹着空白、控制字符也读得对。
 */
export function isAllowedLinkTarget(url: string): boolean {
  try {
    const parsed = new URL(url, RELATIVE_TARGET_BASE)
    return SAFE_PROTOCOLS.has(parsed.protocol.toLowerCase())
  }
  catch {
    return false
  }
}

/**
 * Whether a stored link may be opened from the editor (its card, or
 * Cmd/Ctrl-click): its address names one of the schemes {@link sanitizeUrl}
 * allows. An address with no scheme of its own, such as a relative path or an
 * in-page `#anchor`, is not opened, because {@link sanitizeUrl} would read it
 * as a host rather than as the address it is.
 * Internal helper — not re-exported from the package entry.
 */
export function isOpenableUrl(url: string): boolean {
  const trimmed = url.trim()
  return HAS_SCHEME.test(trimmed) && validateUrl(trimmed)
}
