import { describe, expect, it } from 'vitest'
import { isAllowedLinkTarget, sanitizeUrl, validateUrl } from './linkUtils.js'

describe('scheme-less hosts with a port', () => {
  it('defaults a dotted host with a port to https', () => {
    expect(sanitizeUrl('example.com:8080/path')).toBe('https://example.com:8080/path')
    expect(validateUrl('example.com:8080')).toBe(true)
  })

  it('defaults localhost with a port to https', () => {
    expect(sanitizeUrl('localhost:3000')).toBe('https://localhost:3000/')
    expect(validateUrl('localhost:3000/app?x=1')).toBe(true)
  })

  it('keeps real schemes, including a scheme with digits after the colon', () => {
    expect(sanitizeUrl('tel:911')).toBe('tel:911')
    expect(sanitizeUrl('mailto:a@b.co')).toBe('mailto:a@b.co')
    expect(sanitizeUrl('data:text/plain,hi')).toBe('about:blank')
  })
})

describe('isAllowedLinkTarget', () => {
  it('allows relative targets and the http, https, mailto and tel schemes', () => {
    for (const url of ['/pages/1', '#top', 'page', 'https://example.com', 'HTTP://example.com', 'mailto:me@example.com', 'tel:+123'])
      expect(isAllowedLinkTarget(url), url).toBe(true)
  })

  it('refuses every other scheme, read as a browser reads it', () => {
    for (const url of ['javascript:alert(1)', 'java\tscript:alert(1)', 'sms:+123', 'data:text/html,x', 'notes-app:1'])
      expect(isAllowedLinkTarget(url), url).toBe(false)
  })
})
