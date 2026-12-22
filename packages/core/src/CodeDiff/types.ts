/**
 * @file types.ts
 * @output CodeDiff 对外契约类型：CodeDiffProps、CodeDiffSource、CodeDiffLineRef 等
 * @position CodeDiff 公开类型定义，经 index.ts 导出
 */

import type { VNodeChild } from 'vue'
import type { CodeLanguage } from '../Code/grammar.js'
import type { SyntaxThemeDefinition } from '../Code/syntaxTheme.js'
import type { CollapsibleConfig } from '../Collapsible/useCollapsible.js'

/** hunk 布局方式：单列统一视图，或左右分栏视图。 */
export type CodeDiffViewMode = 'unified' | 'split'

/** 变更行标记样式：`classic`（`+`/`-`）、`bars`（实线/虚线竖条）或 `none`。 */
export type CodeDiffChangeIndicator = 'classic' | 'bars' | 'none'

/** 行内变更精细度：按词、按字符或关闭。 */
export type CodeDiffInlineHighlight = 'word' | 'char' | 'none'

/** 行号所属的文件版本。 */
export type CodeDiffSide = 'old' | 'new'

/**
 * 标识渲染出来的某一行，用于批注与行号点击。
 * 每行在统一视图与分栏视图中拥有唯一且稳定的 `side` + `lineNumber` 锚点：
 * 新增行归 `new`，删除行归 `old`，上下文行归 `new`。
 */
export interface CodeDiffLineRef {
  /** `old` 为原文件（分栏左侧），`new` 为变更后文件（分栏右侧）。 */
  side: CodeDiffSide
  /** `side` 侧从 1 开始的行号。 */
  lineNumber: number
  /** 该行是新增、删除还是上下文。 */
  kind: 'added' | 'removed' | 'context'
  /** 去掉 diff 前缀符号后的行文本。 */
  text: string
}

/**
 * `CodeDiff` 的数据源：传入两份文本 `{ before, after }` 由组件计算差异，
 * 或传入单个文件的 unified diff `{ patch }` 直接读取。
 * `splitUnifiedDiff` 返回的条目可直接作为 patch 数据源传入。
 */
export type CodeDiffSource
  = | {
    /** 变更前文本；新增文件传 `null`。 */
    before: string | null
    /** 变更后文本；删除文件传 `null`。 */
    after: string | null
    /** 文件路径，显示在顶栏并用于推断语法语言。 */
    path?: string
    /** 变更前路径；与 `path` 不同时标为重命名。 */
    oldPath?: string
    /** 变更周围保留的上下文行数。 @default 3 */
    contextLines?: number
    patch?: never
  }
  | {
    /** 单个文件的 unified diff 文本。 */
    patch: string
    /** 覆盖 patch 头部的路径，用于顶栏展示和语言推断。 */
    path?: string
    /** 覆盖 patch 头部的旧路径。 */
    oldPath?: string
    before?: never
    after?: never
    contextLines?: never
  }

export interface CodeDiffProps {
  /** 差异数据源：两份文本或单个文件的 unified diff。 */
  source: CodeDiffSource
  /** 布局方式。 @default 'unified' */
  viewMode?: CodeDiffViewMode
  /** 语法高亮语言标识或语言对象；未传时按文件路径自动推断。 */
  language?: string | CodeLanguage
  /** 可参与按文件名/扩展名推断的语言列表，后者优先。 */
  codeLanguages?: ReadonlyArray<CodeLanguage>
  /** 是否显示行号列。 @default true */
  hasLineNumbers?: boolean
  /** 长行是否自动换行。 @default false */
  isWrapped?: boolean
  /** 变更标记样式。 @default 'classic' */
  changeIndicator?: CodeDiffChangeIndicator
  /** 行内变更精细度。 @default 'word' */
  inlineHighlight?: CodeDiffInlineHighlight
  /** 是否给新增/删除行铺底色。 @default true */
  hasChangeBackground?: boolean
  /**
   * 顶栏是否可折叠。传 `false` 禁用折叠；传 `CollapsibleConfig` 可做受控或设置默认开合。
   * @default true
   */
  collapsible?: boolean | CollapsibleConfig
  /** 顶栏末尾内容（也可通过 `endContent` 插槽传入）。 */
  endContent?: VNodeChild
  /** 在指定行下方渲染整行批注内容（也可通过 `renderLineAnnotation` 作用域插槽传入）。 */
  renderLineAnnotation?: (ref: CodeDiffLineRef) => VNodeChild
  /** 行号点击回调；传入时对应锚点侧的行号渲染为按钮。 */
  onLineNumberClick?: (ref: CodeDiffLineRef, event: MouseEvent) => void
  /** hunk 区域最大高度，超出后纵向滚动。 */
  maxHeight?: number | string
  /** 实例级语法主题。 */
  syntaxTheme?: SyntaxThemeDefinition
}

export interface CodeDiffEmits {
  /** 行号按钮被点击。 */
  lineNumberClick: [ref: CodeDiffLineRef, event: MouseEvent]
}

export interface CodeDiffSlots {
  /** 顶栏末尾内容，例如“已查看”复选框。 */
  endContent?: () => VNodeChild
  /** 行下方的整行批注插槽。 */
  renderLineAnnotation?: (props: CodeDiffLineRef) => VNodeChild
}
