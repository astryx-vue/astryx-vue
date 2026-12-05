import type { AstryxLocale } from '../types.js'

export interface ThumbnailMessages {
  remove: (accessibleName: string) => string
  open: (accessibleName: string) => string
  fallbackName: string
  /** 同时有 `label` 和图片 `alt` 时的名字：调用方的标签（比如文件名）和图片描述。 */
  nameWithAlt: (label: string, alt: string) => string
}

export const thumbnailMessages: Record<AstryxLocale, ThumbnailMessages> = {
  'en': {
    remove: accessibleName => `Remove ${accessibleName}`,
    open: accessibleName => `Open ${accessibleName}`,
    fallbackName: 'Thumbnail',
    nameWithAlt: (label, alt) => `${label} — ${alt}`,
  },
  'zh-CN': {
    remove: accessibleName => `移除 ${accessibleName}`,
    open: accessibleName => `打开 ${accessibleName}`,
    fallbackName: '缩略图',
    nameWithAlt: (label, alt) => `${label}：${alt}`,
  },
}
