import type { CodeLanguage } from '@astryx-vue/core'
import type { Klass, LexicalNode } from 'lexical'
import type { VNodeChild } from 'vue'
import type { RichTextMarkdownExtension } from '../markdownExtensions.js'

export interface RichTextViewPlugins {
  /** 替换内置表格插件（如传入 `RichTextEditorTablePlugin` 开启 `hasCellMerge`）；传 `h(Fragment)` 可关闭。 */
  table?: VNodeChild
  /** 其余自定义插件键，会在内置插件之后按对象键顺序渲染。 */
  [name: string]: VNodeChild
}

export interface RichTextViewProps {
  /** 要渲染的编辑器状态：`JSON.stringify(editorState.toJSON())` 得到的字符串。 */
  value: string
  /** 在默认节点之外额外注册的 Lexical 节点。要和写这份 `value` 时用的一致，自定义节点才读得回来。 */
  nodes?: ReadonlyArray<Klass<LexicalNode>>
  /**
   * 这个视图要画哪些 Markdown 插件的节点，每个都用 `createRichTextExtension` 采用。
   * 插件节点画出来和 core 的 `Markdown` 一样；没在这里给出插件的节点显示它的原文。
   * 传内容转换时用的那些扩展。要在客户端模块里创建：它们带着插件的函数，不是能序列化的 props。
   */
  markdownExtensions?: ReadonlyArray<RichTextMarkdownExtension>
  /**
   * 围栏代码块可以写的语言值：每个都单独引入，例如 `@astryx-vue/core/Code/languages/graphql` 里的 `graphql`，
   * 或者用 `createCodeLanguage` 做的。围栏的语言词是某个值的标识符时，用这个值上色，标题栏显示它的名字，
   * 优先于同名的内置语言；后面的条目优先。不传就和以前一样。
   */
  codeLanguages?: ReadonlyArray<CodeLanguage>
  /**
   * 命名插件对象：键为 `table` 时替换内置表格插件（传 `h(Fragment)` 可关闭；缺失、`null`、`false` 保留内置插件）。
   * 其余键按对象键顺序渲染在内置插件之后。
   */
  plugins?: RichTextViewPlugins
  /**
   * Lexical 编辑器的名字。
   * @default 'astryx-view'
   */
  namespace?: string
}

export interface RichTextViewSlots {
  /**
   * `value` 解析不了（JSON 坏了，或者用了没通过 `nodes` 注册的节点类型）时显示的内容，默认什么也不画。
   * 只读视图读的是持久化的内容，过期或者别的结构的状态恰恰出现在这里，所以不抛错、不带崩宿主页面。
   */
  errorFallback?: () => unknown
  /** 额外的只读内容，渲染在视图里面。放调用 `useLexicalEditor()` 的组件来扩展。 */
  default?: () => unknown
}
