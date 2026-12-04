---
'@astryx-vue/core': patch
'@astryx-vue/cli': patch
---

Button 和 Link 在禁用、恢复时焦点留在控件上，真正禁用的 Button 不再触发调用方除焦点、失焦外的事件监听；按住 Enter 只算一次按下；忙碌的链接按钮允许用 Command（Apple）或 Control 点击在新标签页打开；Banner 关闭按钮和输入框清除按钮的提示不再重复读成描述；按钮按下的缩放改读一个弹层可以设为 1 的倍数；文档说明 `tooltip` 显示在上方、其他需求改用 `Tooltip`（上游 #11514、#11392、#9997、#14070、#11967、#13712、#13814）。
