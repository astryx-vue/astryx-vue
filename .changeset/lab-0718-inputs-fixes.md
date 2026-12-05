---
'@astryx-vue/lab': patch
---

ListInput 的增删要等绑定值真的变了才播报和移焦，用户已经把焦点移走时不再抢回；TransferListSelector 有改动在提交时，列表的增删、全部添加和清空仍可聚焦但标成忙碌，不改值也不播报。
