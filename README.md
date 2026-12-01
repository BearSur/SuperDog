# SuperDog 自动配图

这是一个给自动生成的角色选择头像和立绘的 SillyTavern 扩展，目前主要适配「命定之诗」的 CharInfo v0.3.7。

在你的世界书中按 [配图标签格式](配图标签格式.md) 约定模型输出。扩展只处理新回复中的 `<char_info>`，匹配到图片后把链接写到当前聊天的角色档案和小头像。已有图片配置的角色会跳过。

## 本机安装

保留项目根目录的 `头像库/` 和 `头像索引.jsonl`，并使用 Node.js 22 或更高版本。

在 Mac 上双击 [安装SuperDog.command](安装SuperDog.command)。脚本会配置本机证书、同步扩展到酒馆 1.18 的 Docker 用户目录，并启动头像服务。首次配置证书时，macOS 可能要求输入管理员密码。

刷新酒馆，确认「SuperDog 自动配图」、酒馆助手和卡内「角色管理库」均已启用，停用旧的「CharInfo 希尔芙立绘示例」，再生成一条带配图标签的新回复。使用时保留终端窗口，之后需要启动服务或更新扩展时，可以再次双击同一个脚本。

其他安装位置可以通过 `SUPERDOG_TAVERN_EXTENSIONS_DIR` 指定用户的 `extensions/` 目录。也可以按下面的步骤手动安装。

## 手动安装

CharInfo v0.3.7 的立绘要求 HTTPS。第一次在 Mac 上运行时，在项目根目录为 `127.0.0.1` 生成浏览器信任的本机证书。 [mkcert 文档](https://github.com/FiloSottile/mkcert#readme)

```bash
brew install mkcert
mkcert -install
mkdir -p .superdog-tls
mkcert -key-file .superdog-tls/key.pem -cert-file .superdog-tls/cert.pem 127.0.0.1
```

然后启动头像服务，保留该终端窗口。服务地址是 `https://127.0.0.1:8787`，酒馆页面也从同一台电脑打开。

```bash
node server.mjs
```

把 `superdog-portraits/` 整个文件夹复制到酒馆用户的 `data/default-user/extensions/`。Docker 安装位于酒馆目录的 `docker/data/default-user/extensions/`。刷新酒馆页面，启用「SuperDog 自动配图」、酒馆助手和卡内「角色管理库」，并停用旧的「CharInfo 希尔芙立绘示例」，再生成一条带配图标签的新回复。

换图或重新标注后，重启头像服务并刷新酒馆页，扩展会重新读取索引。已经自动写入的链接也属于已有图片配置。

在项目根目录运行 `node --test` 可以复测匹配排序、已有图保护和扩展的消息处理。

## 头像颜值筛选器

在 Mac 上双击 [打开头像筛选器.command](打开头像筛选器.command)，或在项目根目录运行 `./打开头像筛选器.command`。脚本会启动服务并自动打开浏览器，使用时请保留启动服务的终端窗口。也可以手动运行 `node portrait-review/server.mjs`，再打开 [颜值筛选器](http://127.0.0.1:8788/)。

界面默认跟随系统主题，右上角可以切换暗色模式。筛选器按图片哈希去重，同一张图片显示索引中的第一条记录。

种族、性别、年龄、气质和发色使用单选下拉框，发型和衣服着装可以勾选多项。「其他外貌」可自由填写，每行一项。选择高、中或低颜值会保存评级和当前标签，并显示下一张。点击右上角的「快捷键模式」后，按 `A`、`S`、`D` 分别评为高、中、低。编辑标签时，快捷键暂时停用。

从待评级列表点「上一张」回看已评级的图片时，视图会切换到「全部」。也可以在「查看」菜单中按评级筛选图片。重启筛选器后，默认从尚未评级的头像开始。

结果写入项目根目录的 `头像筛选结果.json`。每条记录包含 `sha256`、原图相对路径 `image`、`rating` 和 `tags`。`rating` 的值为 `high`、`medium` 或 `low`，保留旧版标签但尚未重新评级的记录为 `null`。第一次保存新评级时，文件会改用这个格式，并保留旧记录的标签。后续自动配图可以按评级筛选，再按 `sha256` 与头像索引关联。

## Caeora 素材图鉴

双击 [Caeora 素材浏览.html](Caeora%20素材浏览.html) 即可打开。将页面、`Caeora 素材索引.js` 和 `Caeora 免费 Token 素材/` 放在同一目录。图鉴默认显示无阴影版本，可以按素材包筛选、按文件名搜索，并切换到带阴影、圆形头像或展示图。点击图片可预览并打开原图。

素材目录有变动时，在项目根目录运行 `node scripts/build-caeora-gallery.mjs`，按素材目录里的 `来源.txt` 和实际图片文件重建索引。
