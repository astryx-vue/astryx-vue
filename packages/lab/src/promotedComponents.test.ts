import type * as LabEntry from './index.js'
import { describe, expect, expectTypeOf, it } from 'vitest'
import * as lab from './index.js'

// Lab 入口要是还导出这两个类型，类型检查会在这里报错。
// @ts-expect-error Lab 不导出 InfoTipProps，它归 Core。
type LabInfoTipProps = LabEntry.InfoTipProps
// @ts-expect-error Lab 不导出 InfoTipSize，它归 Core。
type LabInfoTipSize = LabEntry.InfoTipSize

describe('lab entry', () => {
  it('exports no InfoTip, which Core owns', () => {
    expect(Object.keys(lab)).not.toContain('InfoTip')
  })

  it('exports no InfoTip types', () => {
    expectTypeOf<LabInfoTipProps>().toBeAny()
    expectTypeOf<LabInfoTipSize>().toBeAny()
  })
})
