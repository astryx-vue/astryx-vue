/**
 * @file diffPaths.ts
 * @output unified diff 头部的路径与二进制行解析辅助函数
 * @position readUnifiedDiff 内部使用
 */

const GIT_HEADER_PREFIX = 'diff --git '
const BINARY_PREFIX = 'Binary files '
const BINARY_SUFFIX = ' differ'
const BINARY_SEPARATOR = ' and '

const C_ESCAPES: Record<string, number> = {
  'a': 0x07,
  'b': 0x08,
  't': 0x09,
  'n': 0x0A,
  'v': 0x0B,
  'f': 0x0C,
  'r': 0x0D,
  '"': 0x22,
  '\\': 0x5C,
}

const utf8 = new TextDecoder()
const utf8Encoder = new TextEncoder()

/** 解析 `Binary files X and Y differ` 行，按最后一个 ` and ` 分隔。 */
export function parseBinaryLine(
  line: string,
): { oldPath: string, newPath: string } | null {
  if (!line.startsWith(BINARY_PREFIX) || !line.endsWith(BINARY_SUFFIX)) {
    return null
  }
  const middle = line.slice(
    BINARY_PREFIX.length,
    line.length - BINARY_SUFFIX.length,
  )
  const split = middle.lastIndexOf(BINARY_SEPARATOR)
  if (split <= 0 || split + BINARY_SEPARATOR.length >= middle.length) {
    return null
  }
  return {
    oldPath: middle.slice(0, split),
    newPath: middle.slice(split + BINARY_SEPARATOR.length),
  }
}

function readQuoted(
  text: string,
  start: number,
): { value: string, end: number } | null {
  const bytes: number[] = []
  let i = start + 1
  while (i < text.length) {
    const ch = text[i]
    if (ch === '"') {
      return { value: utf8.decode(new Uint8Array(bytes)), end: i + 1 }
    }
    if (ch === '\\' && i + 1 < text.length) {
      const next = text[i + 1]
      const octal = /^[0-7]{3}/.exec(text.slice(i + 1, i + 4))
      if (octal != null) {
        bytes.push(Number.parseInt(octal[0], 8))
        i += 4
        continue
      }
      if (next in C_ESCAPES) {
        bytes.push(C_ESCAPES[next])
        i += 2
        continue
      }
    }
    const codePoint = text.codePointAt(i) ?? 0
    const char = String.fromCodePoint(codePoint)
    bytes.push(...utf8Encoder.encode(char))
    i += char.length
  }
  return null
}

/** 解码 git C 风格引号路径；非引号路径原样返回。 */
export function unquotePath(raw: string): string {
  if (raw.startsWith('"')) {
    const quoted = readQuoted(raw, 0)
    if (quoted != null) {
      return quoted.value
    }
  }
  return raw
}

function stripPrefix(path: string, prefix: 'a/' | 'b/'): string {
  return path.startsWith(prefix) ? path.slice(prefix.length) : path
}

/** 解析 `diff --git a/... b/...` 中的旧新路径。 */
export function parseGitHeader(
  line: string,
): { oldPath: string, newPath: string } | null {
  if (!line.startsWith(GIT_HEADER_PREFIX)) {
    return null
  }
  const rest = line.slice(GIT_HEADER_PREFIX.length)
  const paths = (left: string, right: string): { oldPath: string, newPath: string } => ({
    oldPath: stripPrefix(left, 'a/'),
    newPath: stripPrefix(right, 'b/'),
  })

  if (rest.startsWith('"')) {
    const left = readQuoted(rest, 0)
    if (left != null && rest[left.end] === ' ') {
      return paths(left.value, unquotePath(rest.slice(left.end + 1)))
    }
  }
  if (rest.endsWith('"')) {
    for (
      let split = rest.lastIndexOf(' "');
      split > 0;
      split = rest.lastIndexOf(' "', split - 1)
    ) {
      const right = readQuoted(rest, split + 1)
      if (right != null && right.end === rest.length) {
        return paths(rest.slice(0, split), right.value)
      }
    }
  }
  if (rest.length % 2 === 1) {
    const middle = (rest.length - 1) / 2
    const left = rest.slice(0, middle)
    const right = rest.slice(middle + 1)
    if (
      rest[middle] === ' '
      && stripPrefix(left, 'a/') === stripPrefix(right, 'b/')
    ) {
      return paths(left, right)
    }
  }
  const space = rest.indexOf(' ')
  return space <= 0 ? null : paths(rest.slice(0, space), rest.slice(space + 1))
}

/** `a/src/x.ts` → `src/x.ts`；`/dev/null` → `null`；去除尾部 tab 时间戳并解码引号。 */
export function cleanPath(raw: string, prefix: 'a/' | 'b/'): string | null {
  let path = unquotePath(raw.split('\t')[0].trim())
  if (path === '/dev/null') {
    return null
  }
  if (path.startsWith(prefix)) {
    path = path.slice(prefix.length)
  }
  return path
}
