import type * as LabEntry from './index.js'
import { describe, expect, expectTypeOf, it } from 'vitest'
import * as lab from './index.js'

// Lab 入口要是还导出这些类型，类型检查会在这里报错。
// @ts-expect-error Lab 不导出 InfoTipProps，它归 Core。
type LabInfoTipProps = LabEntry.InfoTipProps
// @ts-expect-error Lab 不导出 InfoTipSize，它归 Core。
type LabInfoTipSize = LabEntry.InfoTipSize
// @ts-expect-error Lab 不导出 CommentPinProps，它归 Core。
type LabCommentPinProps = LabEntry.CommentPinProps
// @ts-expect-error Lab 不导出 SelectableCardGroupProps，它归 Core。
type LabSelectableCardGroupProps = LabEntry.SelectableCardGroupProps
// @ts-expect-error Lab 不导出 TransferListOption，它归 Core。
type LabTransferListOption = LabEntry.TransferListOption
// @ts-expect-error Lab 不导出 ListInputProps，它归 Core。
type LabListInputProps = LabEntry.ListInputProps<unknown>

describe('lab entry', () => {
  it.each(['InfoTip', 'CommentPin', 'SelectableCardGroup', 'SelectableCardGroupItem', 'TransferList', 'TransferListSelector', 'ListInput'])(
    'exports no %s, which Core owns',
    (name) => {
      expect(Object.keys(lab)).not.toContain(name)
    },
  )

  it('exports no promoted component types', () => {
    expectTypeOf<LabInfoTipProps>().toBeAny()
    expectTypeOf<LabInfoTipSize>().toBeAny()
    expectTypeOf<LabCommentPinProps>().toBeAny()
    expectTypeOf<LabSelectableCardGroupProps>().toBeAny()
    expectTypeOf<LabTransferListOption>().toBeAny()
    expectTypeOf<LabListInputProps>().toBeAny()
  })
})
