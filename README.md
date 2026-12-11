# lunaria-site

个人网站。现在处于原型阶段：三个视觉方向并排放着，选定一个之后再做正式版。

在线预览：https://lunariaflora.github.io/lunaria-site/

| 目录 | 内容 |
|---|---|
| `prototypes/a` | Archive OS：复古电脑桌面，第二层是像素化的 3D 小房间 |
| `prototypes/b` | Editorial Diorama：杂志式排版，第二层是一排可转动的“记忆方块” |
| `prototypes/c` | Pop-up Notebook：手账扉页，第二层是手绘风的 3D 立体书 |
| `shared/content.js` | 三个原型共用的中英文内容（标了 placeholder 的是还没确认的） |
| `BRIEF.md` | 原型阶段的设计简报 |

## 本地运行

```bash
npm ci
npm run dev:a          # 或 dev:b / dev:c
npm run build          # 构建全部原型到 dist/
node scripts/shoot.mjs a "#/" "#/memory"   # 用本机 Edge 无头截图
```

推送到 `main` 后，GitHub Actions 会构建并发布到 Pages。

## 约定

- 首页是普通网页，3D 场景在第二层，按需加载。
- “作品”和“记忆”是两个分开的世界，不出现在同一个场景里。
- 中英文可切换，不做深色模式，不依赖外网字体和 CDN。
