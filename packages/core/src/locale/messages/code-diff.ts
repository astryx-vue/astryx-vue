import type { AstryxLocale } from '../types.js'

export interface CodeDiffMessages {
  /** 代码差异区域的默认无障碍名。 */
  label: string
  /** 重命名文件的路径显示格式。 */
  renamedPath: (oldPath: string, newPath: string) => string
  /** 新增文件状态标签。 */
  statusAdded: string
  /** 删除文件状态标签。 */
  statusDeleted: string
  /** 重命名文件状态标签。 */
  statusRenamed: string
  /** 顶栏新增行数简称（对读屏隐藏）。 */
  addedCount: (count: number) => string
  /** 顶栏删除行数简称（对读屏隐藏）。 */
  removedCount: (count: number) => string
  /** 顶栏增删行数的读屏播报句子。 */
  stats: (added: number, removed: number) => string
  /** 变更列给读屏播报的新增标签。 */
  added: string
  /** 变更列给读屏播报的删除标签。 */
  removed: string
  /** 行号按钮的无障碍名。 */
  lineNumberButton: (side: 'old' | 'new', line: number) => string
  /** 读屏表头：原始行号列。 */
  columnOldLine: string
  /** 读屏表头：更改后行号列。 */
  columnNewLine: string
  /** 读屏表头：变更标记列。 */
  columnChange: string
  /** 读屏表头：统一视图代码列。 */
  columnCode: string
  /** 读屏表头：分栏视图原始代码列。 */
  columnOldCode: string
  /** 读屏表头：分栏视图更改后代码列。 */
  columnNewCode: string
  /** 二进制文件占位文案。 */
  binary: string
  /** 无内容变更占位文案。 */
  noChanges: string
  /** 大幅更改折叠行说明。 */
  largeChange: (count: number) => string
  /** 展开大幅更改按钮文案。 */
  showFullDiff: string
  /** 收起大幅更改按钮文案。 */
  hideFullDiff: string
}

function formatCount(count: number, locale: AstryxLocale): string {
  return new Intl.NumberFormat(locale).format(count)
}

export const codeDiffMessages: Record<AstryxLocale, CodeDiffMessages> = {
  'en': {
    label: 'Diff',
    renamedPath: (oldPath, newPath) => `${oldPath} → ${newPath}`,
    statusAdded: 'Added',
    statusDeleted: 'Deleted',
    statusRenamed: 'Renamed',
    addedCount: count => `+${formatCount(count, 'en')}`,
    removedCount: count => `−${formatCount(count, 'en')}`,
    stats: (added, removed) =>
      `${formatCount(added, 'en')} ${added === 1 ? 'line' : 'lines'} added, ${formatCount(removed, 'en')} ${removed === 1 ? 'line' : 'lines'} removed`,
    added: 'Added',
    removed: 'Removed',
    lineNumberButton: (side, line) =>
      `${side === 'old' ? 'Original' : 'Changed'} line ${formatCount(line, 'en')}`,
    columnOldLine: 'Original line number',
    columnNewLine: 'Changed line number',
    columnChange: 'Change',
    columnCode: 'Code',
    columnOldCode: 'Original code',
    columnNewCode: 'Changed code',
    binary: 'Binary file not shown',
    noChanges: 'No content changes',
    largeChange: count => `Large change: ${formatCount(count, 'en')} ${count === 1 ? 'line' : 'lines'}`,
    showFullDiff: 'Show full diff',
    hideFullDiff: 'Hide full diff',
  },
  'zh-CN': {
    label: '差异',
    renamedPath: (oldPath, newPath) => `${oldPath} → ${newPath}`,
    statusAdded: '已添加',
    statusDeleted: '已删除',
    statusRenamed: '已重命名',
    addedCount: count => `+${formatCount(count, 'zh-CN')}`,
    removedCount: count => `−${formatCount(count, 'zh-CN')}`,
    stats: (added, removed) =>
      `新增 ${formatCount(added, 'zh-CN')} 行，删除 ${formatCount(removed, 'zh-CN')} 行`,
    added: '已添加',
    removed: '已删除',
    lineNumberButton: (side, line) =>
      `${side === 'old' ? '原始' : '更改后'}第 ${formatCount(line, 'zh-CN')} 行`,
    columnOldLine: '原始行号',
    columnNewLine: '更改后行号',
    columnChange: '更改',
    columnCode: '代码',
    columnOldCode: '原始代码',
    columnNewCode: '更改后的代码',
    binary: '不显示二进制文件',
    noChanges: '无内容更改',
    largeChange: count => `大幅更改：${formatCount(count, 'zh-CN')} 行`,
    showFullDiff: '显示完整差异',
    hideFullDiff: '隐藏完整差异',
  },
}
