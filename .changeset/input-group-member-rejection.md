---
'@astryx-vue/core': patch
'@astryx-vue/cli': patch
---

带标签的 InputGroup 里，DateInput、TimeInput、NumberInput 拒绝了打进来的内容时，拒绝说明作为组的 error 状态显示在组下方，行和组里每个输入框都用 `aria-describedby` 指向它，读屏只念一次。好几个字段都被拒时显示排在最前面那个的，它改好后接着显示下一个，文字相同时不重念；组自己带说明的 error 状态照样显示，warning、success 和不带说明的 error 在拒绝期间让位；字段自己带说明的 error 状态顶替了拒绝说明时，组下方不显示这条拒绝。DateTimeInput 仍在自己的状态里显示拒绝。
