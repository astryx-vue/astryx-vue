import type { RubySegment } from './types.js'

/** 拼接所有片段的原文文本。 */
export function segmentsToText(segments: RubySegment[]): string {
  return segments.map(segment => segment.text).join('')
}
