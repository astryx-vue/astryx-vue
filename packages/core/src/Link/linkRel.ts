/** 链接的 `rel`：`target="_blank"` 时补上 `noopener noreferrer`，和 Link 一样；没有内容时返回 undefined。 */
export function linkRel(target: string | undefined, rel: string | undefined): string | undefined {
  const tokens = new Set((rel ?? '').split(/\s+/).filter(Boolean))
  if (target === '_blank') {
    tokens.add('noopener')
    tokens.add('noreferrer')
  }
  return tokens.size > 0 ? [...tokens].join(' ') : undefined
}
