---
'@astryx-vue/cli': patch
---

`init --features agents,` 这种多出一个逗号的写法不再报错，空项会被跳过；只有逗号和空格的 `--features` 报 `ERR_INVALID_ARGUMENT`。
