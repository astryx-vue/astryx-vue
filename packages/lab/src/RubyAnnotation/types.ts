/** 单个注音片段：原文及可选对齐读音。 */
export interface RubySegment {
  /** 原文文本；将所有片段拼接起来必须精确还原整段文字。 */
  text: string
  /**
   * 对齐的读音（拼音、注音符号、振假名等）；无注音时省略或传 `null`。
   * 中文通常一字一段，日文复合词可多个字符共用一个读音。
   */
  reading?: string | null
}

export interface RubyAnnotationProps {
  /** 注音片段数组。 */
  segments: RubySegment[]
  /** 是否显示注音；为 `false` 时渲染纯原文文本。@default true */
  hasReadings?: boolean
  /** 注音的 BCP-47 语言标签，写入 `<rt>`（如 `'zh-Latn'`、`'zh-Bopo'`、`'ja'`）。 */
  annotationLang?: string
  /** 原文的 BCP-47 语言标签，写入根元素。 */
  lang?: string
  /** 注音相对正文字号的比例，支持 `round()` 时按整像素取整。@default 0.55 */
  annotationRatio?: number
}
