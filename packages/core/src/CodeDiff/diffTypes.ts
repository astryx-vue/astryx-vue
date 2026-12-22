/**
 * @file diffTypes.ts
 * @output CodeDiff 内部使用的文件差异模型：DiffFile、DiffHunk、DiffLine、DiffLineKind、DiffFileStatus
 * @position 仅限 CodeDiff 内部使用，不对外导出
 */

/** 一行差异的类型：新增、删除或上下文。 */
export type DiffLineKind = 'added' | 'removed' | 'context'

/** 文件整体的变更类型。 */
export type DiffFileStatus = 'added' | 'deleted' | 'modified' | 'renamed'

/** hunk 中的一行，已去掉开头的 `+`、`-` 或空格标记。 */
export interface DiffLine {
  kind: DiffLineKind
  /** 去掉 diff 标记后的文本内容。 */
  content: string
  /** 旧文件中的 1-based 行号；新增行为 `null`。 */
  oldLineNumber: number | null
  /** 新文件中的 1-based 行号；删除行为 `null`。 */
  newLineNumber: number | null
}

/** 一个 `@@` hunk：连续变更行及其上下文。 */
export interface DiffHunk {
  /** 原始 hunk 头，例如 `@@ -12,7 +12,9 @@ function save()`。 */
  header: string
  oldStart: number
  oldLines: number
  newStart: number
  newLines: number
  lines: DiffLine[]
  /**
   * 变更规模过大无法逐行比较时为 `true`。此时旧行全部标为删除、新行全部标为新增，
   * CodeDiff 会将其折叠在带标签的展开控件后面。
   */
  isReplacedBlock?: boolean
}

/** 单个文件的差异数据。 */
export interface DiffFile {
  /** 变更前路径；新增文件为 `null`。 */
  oldPath: string | null
  /** 变更后路径；删除文件为 `null`。 */
  newPath: string | null
  status: DiffFileStatus
  /** patch 报告为二进制变更且无行 hunk 时为 `true`。 */
  isBinary: boolean
  hunks: DiffHunk[]
}
