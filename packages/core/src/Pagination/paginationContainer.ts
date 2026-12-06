/** 分页样式里容器查询用的容器名，pagination.css 里的 `@container astryx-pagination` 量的就是它。 */
export const PAGINATION_CONTAINER_NAME = 'astryx-pagination'

/**
 * 找到分页的容器查询实际量的那个元素：从分页根节点往上，第一个名叫
 * `astryx-pagination`、又真是尺寸容器的元素。通常就是根节点自己；
 * 放进 Table 的分页栏时，根节点按内容收窄，容器换成整行分页栏。
 * 浏览器拿不到容器信息（例如测试环境）时退回根节点。
 */
export function findPaginationContainer(root: HTMLElement): HTMLElement {
  const view = root.ownerDocument.defaultView
  if (!view)
    return root
  for (let element: HTMLElement | null = root; element; element = element.parentElement) {
    const style = view.getComputedStyle(element)
    const type = style.containerType
    if (!type || type === 'normal')
      continue
    if ((style.containerName ?? '').split(/\s+/).includes(PAGINATION_CONTAINER_NAME))
      return element
  }
  return root
}
