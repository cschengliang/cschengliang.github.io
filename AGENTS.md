# 页面设计约定

以下约定适用于本仓库的页面设计与样式修改。

1. 页面设计仅考虑桌面端，无需适配手机；不新增专门的移动端布局或断点。
2. UI 风格参考 Anthropic Alignment Science Blog（`https://alignment.anthropic.com/`）的编辑/论文专注阅读美学，并针对中文技术长文优化：暖象牙纸底 `#FAF9F5` / 暖炭黑深色 `#161614`、衬线标题与清晰中文正文排版、克制的陶土强调色，以及支持一键切换专注阅读模式。
3. 网站定位为技术博客，页面布局应更紧凑，以文章阅读和内容导航为核心；控制留白、区块间距与卡片尺寸，避免大幅宣传式首屏和过多装饰占据内容空间。

# 构建与发布

- 本地构建：`npm ci && npm run docs:build`
- 推送到 `main` 后，GitHub Actions 自动部署
- 不要提交 `docs/`（构建产物）

- 新文章放在 `site/blog/`，并在 `index.html` 与 `site/.vitepress/config.mts` 注册入口与上下篇顺序
