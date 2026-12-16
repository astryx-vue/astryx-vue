---
'@astryx-vue/core': patch
'@astryx-vue/cli': patch
---

InputGroup 里的输入框不再画自己的标签、说明和状态框，组这一行始终只有一行高：字段自己的标签、说明和状态说明改为只给读屏，接在组的标签和说明后面念，状态图标也不再画。TextInput、TextArea、Typeahead 等组内控件的读屏名字都带上组标签，并接上组的说明和状态。没写 `label` 的组也有状态区，组内 DateInput、TimeInput、NumberInput、DateTimeInput 的拒绝说明照样显示在组下方；开发环境会提醒给组补上 `label`。Field 的默认插槽新增 `labelledBy`，控件的 `aria-labelledby` 用它就能在组里带上组标签。
