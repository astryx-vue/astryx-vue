---
'@astryx-vue/core': patch
---

ChatComposerInput 载入或回溯（ArrowUp、ArrowDown）草稿时，会用触发器的 `deserialize` 把草稿里按空白分开的整词还原成芯片；返回的令牌值必须和原词一致，含空白的值仍是普通文字，草稿的序列化结果不变。
