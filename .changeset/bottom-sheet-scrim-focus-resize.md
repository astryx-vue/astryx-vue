---
'@astryx-vue/core': patch
---

BottomSheet 和 BottomSheetSwitcher 的遮罩只在按下和松手都落在遮罩上时才关闭（Dialog、Drawer 同样不再把从遮罩按下、在框里松手的一下当成点遮罩）；没有遮罩的 BottomSheet 里有焦点的内容随它一起关掉时焦点回到打开者；关闭后被页面滚出视野的打开者会滚回视野；窗口尺寸变化时抽屉留在原来那一档（正在落定的也转向新窗口里的同一档）；主题 reducedMotion: 'always' 时抽屉的位移、叠放和遮罩立刻落定，手指下滑关闭原地淡出，不再振动。
