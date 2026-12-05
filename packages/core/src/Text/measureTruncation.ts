import { parentAcrossShadow } from '../utils/flatTree.js'

/**
 * 沿扁平树往上，有没有哪个盒子用 `transform`、`rotate` 或 `scale` 把元素转了、
 * 斜切了或翻转了。`rotate`、`matrix3d()` 和读不懂的值都算转过。
 * 不读 `translate` 和 `offset-path`，也看不进封闭的 shadow root。
 */
function hasAxisAlignedFrame(element: HTMLElement): boolean {
  let node: Node | null = element
  for (; node?.nodeType === 1; node = parentAcrossShadow(node)) {
    const { rotate, scale, transform } = getComputedStyle(node as Element)
    // 不转、不斜切、不翻转的二维变换算出来是 `matrix(a, 0, 0, d, …)`，a、d 为正。
    if (
      (rotate && rotate !== 'none')
      || scale?.includes('-')
      || (transform && transform !== 'none' && !/^matrix\([^-,][^,]*, -?0, -?0, [^-]/.test(transform))
    ) {
      return false
    }
  }
  return true
}

/**
 * 多行截断的元素里，文字有没有超出行数限制。
 *
 * 先用 Range 量内容的真实高度（`-webkit-line-clamp` 会把 scrollHeight 也夹成
 * 容器高度），不比容器高就没有截断。比容器高时，在没被转动或翻转的框里逐行看
 * 行的垂直中心：只有中心落到内容区下沿以下的行才算被截掉。所以行内子元素
 * 上下相等的内边距（比如加大了点击区的链接），或上下相差不到一行的内边距，
 * 不再算作截断。框被转动、斜切、翻转，或行往上排、两个轴缩放不一致时，
 * 行的矩形不再跟着行走，仍按内容高度判断。Range 不可用时退回 scrollHeight。
 */
export function measureLineClampTruncation(element: HTMLElement): boolean {
  try {
    const range = element.ownerDocument.createRange()
    range.selectNodeContents(element)
    const contentBox = range.getBoundingClientRect()
    if (contentBox.height <= element.clientHeight + 1)
      return false
    const rects = range.getClientRects()
    // 读不到行时只能按内容高度判断。
    if (rects.length === 0)
      return true
    const height = element.offsetHeight
    const width = element.offsetWidth
    // 高度为 0 的框把每一行都夹掉了。
    if (height === 0)
      return true
    // 高度比把布局像素换算成行矩形所在的视口像素。
    const box = element.getBoundingClientRect()
    const scaleY = box.height / height
    const paddingBottom = Number.parseFloat(getComputedStyle(element).paddingBottom) || 0
    const contentBottom = box.top + (element.clientTop + element.clientHeight - paddingBottom) * scaleY
    for (const rect of rects) {
      if (rect.height > 0 && rect.top + rect.height / 2 > contentBottom)
        return true
    }
    // offset 尺寸取整到整像素，每个轴的缩放是一个区间：尺寸除以 offset 加减半像素。
    // 两轴区间不重叠、行往上排，或样式链上有转动，都按内容高度判断。
    return (
      box.width * (height - 0.5) > box.height * (width + 0.5)
      || box.height * (width - 0.5) > box.width * (height + 0.5)
      || rects[0]!.top > rects[rects.length - 1]!.top
      || !hasAxisAlignedFrame(element)
    )
  }
  catch {
    // Range 不可用（如 jsdom）时退回 scrollHeight。
  }
  return element.scrollHeight > element.clientHeight + 1
}
