# SuperDog 自动配图

SuperDog 是适配「命定之诗」CharInfo v0.3.7 的 SillyTavern 扩展。它读取新回复中 `<char_info>` 的配图标签，为角色和怪物匹配头像和立绘。已有图片的角色会跳过。

## 安装与使用

1. 将 [superdog-portraits](sillytavern/superdog-portraits/) 整个文件夹复制到酒馆的 `data/default-user/extensions/` 目录。需要 SillyTavern 1.18.0 或更高版本。
2. 在打开酒馆页面的电脑上另行运行 SuperDog 配图服务。插件会向 `https://127.0.0.1:8787/match` 请求图片，仓库仅提供酒馆扩展。
3. 刷新酒馆，启用「SuperDog 自动配图」、酒馆助手和卡内「角色管理库」。生成一条带配图标签的新回复即可触发匹配。
