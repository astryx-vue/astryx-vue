/**
 * @file language.ts
 * @input A file path from a diff and the listed language values
 * @output inferLanguage(path, codeLanguages): the language a file's name or
 *   extension infers, a listed value first
 * @position Lab helper used by DiffViewer when `language` is not given
 */

import type { CodeLanguage } from '@astryx-vue/core'

const EXTENSION_LANGUAGES: Record<string, string> = {
  ts: 'ts',
  mts: 'ts',
  cts: 'ts',
  tsx: 'tsx',
  js: 'js',
  mjs: 'js',
  cjs: 'js',
  jsx: 'jsx',
  json: 'json',
  html: 'html',
  htm: 'html',
  xml: 'xml',
  svg: 'svg',
  css: 'css',
  scss: 'scss',
  less: 'less',
  py: 'python',
  sh: 'bash',
  bash: 'bash',
  zsh: 'zsh',
  php: 'php',
  hack: 'hack',
  yaml: 'yaml',
  yml: 'yaml',
  md: 'markdown',
  markdown: 'markdown',
  c: 'c',
  h: 'c',
  cpp: 'cpp',
  cc: 'cpp',
  cxx: 'cpp',
  hpp: 'cpp',
  hh: 'cpp',
  sql: 'sql',
  rs: 'rust',
  kt: 'kotlin',
  kts: 'kotlin',
  swift: 'swift',
  go: 'go',
}

/**
 * The language a file's name or extension infers: a listed value first (a
 * later entry wins), then a built-in, else plain text.
 * `src/app.ts` → `ts`; `Dockerfile` → the listed dockerfile value.
 */
export function inferLanguage(
  path: string | null,
  codeLanguages?: ReadonlyArray<CodeLanguage>,
): string | CodeLanguage {
  if (path == null)
    return 'plaintext'

  const base = path.slice(path.lastIndexOf('/') + 1)
  const dot = base.lastIndexOf('.')
  const extension = dot > 0 ? base.slice(dot + 1).toLowerCase() : null

  if (codeLanguages != null) {
    for (let i = codeLanguages.length - 1; i >= 0; i--) {
      const language = codeLanguages[i]
      if (language.fileNames.includes(base) || (extension != null && language.fileExtensions.includes(extension)))
        return language
    }
  }

  return extension == null ? 'plaintext' : (EXTENSION_LANGUAGES[extension] ?? 'plaintext')
}
