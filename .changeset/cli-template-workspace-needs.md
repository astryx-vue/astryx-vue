---
'@astryx-vue/cli': patch
---

`template` 复制页面到工作区（monorepo）里的某个包时，缺失依赖的检查把工作区根目录已声明的依赖也算进去；包管理器按工作区根的锁文件判断，安装命令只装到接收模板的那个包（如 `pnpm --filter <包名> add ...`），不再装进根目录或误用 npm。
