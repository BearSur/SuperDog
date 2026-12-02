# 特殊角色库（Special）

用于存放知名动漫、影视、游戏角色等**有名有姓的专属立绘**。本功能纯本地离线运行，不连接任何线上图库；清单中未收录的角色会直接留空，不会回退到人类或怪物库。

## 如何添加角色

1. 把角色立绘放到 `collections/special/图片/` 目录下（支持 `.png` / `.jpg` / `.webp` / `.gif` / `.avif`）。
2. 在 [特殊角色索引.json](特殊角色索引.json) 中追加一条记录，然后重启 `node sillytavern/server.mjs` 即可生效。

### 单图示例

```json
[
  {
    "id": "gojo-satoru",
    "name": "五条悟",
    "work": "咒术回战",
    "work_aliases": ["咒术", "Jujutsu Kaisen"],
    "aliases": ["五条悟", "五条", "五条老师", "Gojo", "Satoru Gojo"],
    "image": "图片/五条悟.png"
  },
  {
    "id": "levi-ackerman",
    "name": "利威尔",
    "work": "进击的巨人",
    "work_aliases": ["巨人", "Attack on Titan"],
    "aliases": ["利威尔", "利威尔阿卡曼", "利威尔兵长", "兵长", "Levi"],
    "image": "图片/利威尔.webp"
  }
]
```

### 同角色多皮肤示例（可选）

如果同一个角色准备了多张不同造型的图，可以用 `images` 替代 `image`：

```json
{
  "id": "gojo-satoru",
  "name": "五条悟",
  "work": "咒术回战",
  "aliases": ["五条悟", "五条", "五条老师"],
  "images": [
    { "file": "图片/五条悟-眼罩.png", "hints": ["眼罩", "墨镜", "黑衣"] },
    { "file": "图片/五条悟-六眼.png", "hints": ["六眼", "摘眼罩", "蓝眼"] }
  ]
}
```

## 名字归一化规则

匹配前会自动去掉空格、中英文间隔号（`·` `•` `-` `_`）以及括号备注（如 `五条悟（高专）` → `五条悟`），英文自动忽略大小写。
