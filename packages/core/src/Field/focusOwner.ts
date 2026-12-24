/**
 * 状态字段的焦点归属标记：只有字段自身的编辑器/触发器获焦时，外框才绘制整框焦点环；
 * 清除、日历、步进或状态说明等内嵌按钮获焦时，仅显示按钮自身的焦点样式。
 */
export const fieldBoxProps = {
  'data-astryx-focus-owner': 'field-box',
} as const

export const fieldEditorProps = {
  'data-astryx-focus-owner': 'field-editor',
} as const

/** 既作外框又作自身 Tab 停靠点的字段容器（如收起的 Tokenizer / PowerSearch）。 */
export const fieldBoxEditorProps = {
  'data-astryx-focus-owner': 'field-box field-editor',
} as const
