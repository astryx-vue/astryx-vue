---
'@astryx-vue/core': patch
'@astryx-vue/cli': patch
---

Carousel 不传 `label` 时用调用方写的 `aria-label` 给区域命名；调用方传的 `aria-labelledby`、`id`、`data-*` 等属性会落到轮播根元素上，传了 `aria-labelledby` 时区域由它指向的文字命名。
