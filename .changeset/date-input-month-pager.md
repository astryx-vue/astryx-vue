---
'@astryx-vue/core': patch
'@astryx-vue/cli': patch
---

DateInput、DateTimeInput 的底部面板在手指下像 iOS 日历一样按月翻页：一次最多翻一个月，按 iOS 翻页曲线落定，标题随拖动过半就换，箭头滑动途中再点接着翻；面板里拖动横向先走够 10px 才归日历；触控板横扫松手时同样翻页；减少动态效果时改为 200ms 淡入淡出。鼠标或触控板为主指针时仍是原生滚动。任何指针下 PageUp/PageDown 按月移动键盘焦点、加 Shift 按年移动，标题跟着焦点走；日历里能 Tab 到的那一天优先是已选日期，翻页月历只有屏幕上那个月能 Tab 进入。
