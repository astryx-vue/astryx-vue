// @vitest-environment node
import { readFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { describe, expect, it } from 'vitest'

// happy-dom 不匹配任何平台查询，这里读样式源码。
const css = readFileSync(resolve(dirname(fileURLToPath(import.meta.url)), '../../styles/toast.css'), 'utf8')
  .replace(/\/\*[\s\S]*?\*\//g, '')

describe('toastViewport 底部留白', () => {
  it('只在 iOS 和 iPadOS 上把底部留白兜底到 34px，与指针类型无关', () => {
    expect(css).toMatch(/@supports \(-webkit-touch-callout: none\) \{\s*\.astryx-toast-viewport \{\s*--_toast-bottom-floor: 34px;/)
    expect(css).not.toMatch(/pointer: coarse\) \{\s*\.astryx-toast-viewport \{\s*--_toast-bottom-floor/)
  })

  it('底部视口的留白是 16px 加上安全区与兜底值中较大的那个', () => {
    expect(css).toContain('padding-block-end: calc(var(--astryx-spacing-4, 16px) + max(env(safe-area-inset-bottom, 0px), var(--_toast-bottom-floor, 0px)));')
  })
})
