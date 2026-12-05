import type { ComputedRef, Ref, ShallowRef } from 'vue'
import type { SearchSource } from '../composables/useAsyncSource.js'
import type { PowerSearchLookup } from './config.js'
import type { DraftReport } from './sheetDraftEdits.js'
import type { FilterValue, PowerSearchField, PowerSearchFilter, PowerSearchItem, PowerSearchOperator } from './types.js'

/** `people`：人员字段的「更多」行在值那一步的位置打开它的 Tokenizer 弹层，叠在「添加筛选条件」上面。 */
export type SheetStep = 'manage' | 'fields' | 'value' | 'people'

/** 换步骤之后焦点该落在哪。 */
export type PendingSheetFocus
  = | { readonly type: 'manager-add' }
    | { readonly type: 'content-search' }
    | {
      readonly type: 'manager-filter'
      readonly sourceFilter: PowerSearchFilter
      readonly sourceSignature: string
      readonly preferredIndex: number
      /** 删除之后落到那一行末尾的删除按钮上，连着删不用重新瞄准。 */
      readonly part?: 'remove'
    }
    | { readonly type: 'field', readonly fieldKey: string }

/** 值那一步正在编辑的条件。 */
export interface FilterDraft {
  readonly mode: 'create' | 'edit'
  /** 这次流程里打开过几次值那一步：编辑器按它重建，同一字段的两个条件不共用状态。 */
  readonly generation: number
  /** 从「添加筛选条件」里的哪个控件来的，取消时回到那里。 */
  readonly returnFocus?: 'field' | 'content-search'
  readonly filterIndex?: number
  readonly sourceFilter?: PowerSearchFilter
  readonly sourceSignature?: string
  readonly field: string
  readonly operator?: string
  readonly value?: FilterValue
  /** 只按值匹配的「更多」行带来的文字：运算符还是 `openingOperator` 时，它是编辑器打开时的查询。 */
  readonly openingQuery?: string
  readonly openingOperator?: string
}

/** 「更多」行打开的人员搜索，以及它搜的文字。 */
export interface PeopleSearch {
  readonly field: PowerSearchField
  readonly operator: PowerSearchOperator
  readonly source: SearchSource
  readonly query: string
  /** 每按一次「更多」行就重建一次弹层。 */
  readonly generation: number
}

export interface PowerSearchSheetFlowOptions {
  isOpen: () => boolean
  /** 字段已提交的条件，草稿从它开始。 */
  committed: () => readonly PowerSearchFilter[]
  lookup: () => PowerSearchLookup
  isInteractive: () => boolean
  /** 「完成」把草稿的改动按顺序交给它。 */
  commit: DraftReport
  /** 整个流程关上。 */
  close: () => void
  /** 一个条件读出来的文字。 */
  describe: (filter: PowerSearchFilter) => string
  /** 换步骤之后要播报的话。 */
  announce: (message: string) => void
  added: (label: string) => string
  removed: (label: string) => string
  cleared: (keptReadOnly: boolean) => string
}

export interface PowerSearchSheetFlow {
  step: Readonly<Ref<SheetStep | null>>
  /** 草稿里的条件。 */
  filters: Readonly<ShallowRef<readonly PowerSearchFilter[]>>
  draft: Readonly<ShallowRef<FilterDraft | null>>
  /** 人员字段的「更多」行打开的搜索；弹层退场后仍挂着，下次按「更多」重建。 */
  peopleSearch: Readonly<ShallowRef<PeopleSearch | null>>
  pendingFocus: ShallowRef<PendingSheetFocus | null>
  fieldQuery: Readonly<Ref<string>>
  contentQuery: Readonly<Ref<string>>
  isClearConfirmationOpen: Readonly<Ref<boolean>>
  isDiscardConfirmationOpen: Ref<boolean>
  isInteractive: ComputedRef<boolean>
  isDraftDirty: ComputedRef<boolean>
  /** 从触发器直接进了「添加筛选条件」（没有条件时）。 */
  isDirectEntry: ComputedRef<boolean>
  isManageSheetOpen: ComputedRef<boolean>
  isFieldsSheetOpen: ComputedRef<boolean>
  isValueSheetOpen: ComputedRef<boolean>
  isRowButton: (filter: PowerSearchFilter) => boolean
  isImmediateAddField: (field: PowerSearchField) => boolean
  commitAndClose: () => void
  requestDismiss: () => void
  discard: () => void
  openFieldList: () => void
  handleFieldSelect: (field: PowerSearchField) => void
  handleContentSuggestionSelect: (item: PowerSearchItem | null | undefined) => void
  handleFilterEdit: (index: number) => void
  handleRemoveFilter: (index: number) => void
  setFieldQuery: (query: string) => void
  setContentQuery: (query: string) => void
  openClearConfirmation: () => void
  closeClearConfirmation: (confirmed: boolean) => void
  handleOperatorSelect: (operator: PowerSearchOperator) => void
  setDraftValue: (value: FilterValue) => void
  /** 值被清空：草稿回到没有值。 */
  unstageDraft: () => void
  handleSave: () => void
  commitSavedFilter: (current: FilterDraft, filter: PowerSearchFilter) => void
  returnFromValue: () => void
  handleRemove: () => void
  onManageOpenChange: (open: boolean) => void
  onFieldsOpenChange: (open: boolean) => void
  onValueOpenChange: (open: boolean) => void
  /** 人员弹层「保存」了至少一个条目：加一个条件，回到「筛选条件」。 */
  handlePeopleSave: (value: FilterValue) => void
  /** 人员弹层没加条件就关上：回到「添加筛选条件」，文字留着。 */
  onPeopleClose: () => void
}
