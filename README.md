# SuperDog 自动配图

SuperDog 是适配「命定之诗」CharInfo v0.3.7 的 SillyTavern 扩展。它读取新回复中 `<char_info>` 的配图标签，为角色和怪物匹配头像和立绘。已有图片的角色会跳过。

## 安装与使用

1. 在 SillyTavern 1.16.0 或更高版本打开「扩展」→「安装扩展」，粘贴 `https://github.com/BearSur/SuperDog` 并安装。
2. 刷新酒馆，启用「SuperDog 自动配图」、酒馆助手和卡内「角色管理库」。如果以前手动安装过 `superdog-portraits`，请停用旧副本。
3. 在酒馆的「世界书」中导入 [SuperDog 配图标签世界书](examples/SuperDog-配图标签世界书-含怪物.json)，并在聊天中启用。人形、怪物、知名特殊角色（special）三个条目可分别开关。
4. 在打开酒馆页面的电脑上运行 SuperDog 配图服务，再生成一条带配图标签的新回复。插件会向 `https://127.0.0.1:8787/match` 请求图片，配图服务需另行准备。
