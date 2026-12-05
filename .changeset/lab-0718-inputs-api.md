---
'@astryx-vue/lab': minor
---

SelectableCardGroup 用 `type` 选单选或多选（替换 `selectionMode`，类型 `SelectableCardGroupSelectionMode` 改名 `SelectableCardGroupType`，根元素的 `data-selection-mode` 改为 `data-type`）；TransferList 和 TransferListSelector 的 `noResultsText` 改名 `emptySearchText`，另有 `#emptySearch` 插槽可以放链接或按钮；ListInput 的 `class`、`style` 落到字段外框，其余属性（含 `id`、`aria-*`）落到分组元素；TransferList 两栏的布局层不再是主题目标（`astryx-transfer-list-collection` 改为根块的元素类 `astryx-transfer-list__panels`）。
