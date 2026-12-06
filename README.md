# 她在屏幕里 · SHE.EXE

一段关于雨夜、同人漫画与百合心动的原创互动视觉小说。澪住在一台旧电脑的副本里。她留下了一份上锁的草稿，也记得玩家愿意告诉她的事。

- 选择对话推动四章故事，发现三个可归档的结局。
- 打开桌面应用探索记忆库、雨夜电台、主题和设置。
- 选择与心情改变房间光线。也可手动切换桌面外观，关闭动态效果。
- 用鼠标、触屏或数字键 1–3 回应。电台在主动播放后可在后台持续演奏。
- 游戏使用浏览器本地存储，重玩可保留记忆及已发现结局。设置中可以清空存档。存档按浏览器和站点地址保存。

## 运行

需要 Node.js 20.19+ 或 22.12+。

```bash
npm ci
npm run dev
```

`npm run build` 输出可部署到 Vercel Hobby 的静态站点 `dist/`。Vercel 框架预设选 Vite，无需环境变量或数据库。

## 测试

```bash
npx playwright install chromium
npm run build
npm test
```

已有 Chromium 时可用 `CHROMIUM_PATH` 指定路径。用 `BASE_URL` 指向部署地址可复用全套测试。测试覆盖手机与桌面视口、三种结局、解谜、播放器、主题和存档。

## 资源

剧情、角色、界面及音乐编曲均为本项目原创。角色和房间为本项目生成的插画。电台通过 Web Audio 在浏览器中合成，字体 Space Grotesk 使用 SIL Open Font License，许可证见 `public/fonts/OFL.txt`。网站运行无需外部 API、付费资源或 CDN。
